const prisma = require('../prismaClient');
const { getIO } = require('../socket');

exports.createPoll = async (req, res) => {
  try {
    const { question, creatorId, options, isPublished } = req.body;
    if (!question || !creatorId || !Array.isArray(options) || options.length === 0) return res.status(400).json({ error: 'question,creatorId,options required' });

    const poll = await prisma.poll.create({
      data: {
        question,
        creator: { connect: { id: creatorId } },
        isPublished: Boolean(isPublished),
        options: { create: options.map((text) => ({ text })) }
      },
      include: { options: true }
    });
    res.status(201).json(poll);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

exports.getPoll = async (req, res) => {
  const id = Number(req.params.id);
  try {
    const poll = await prisma.poll.findUnique({ where: { id }, include: { options: { include: { votes: true } }, creator: { select: { id: true, name: true } } } });
    if (!poll) return res.status(404).json({ error: 'not found' });
    const transformed = { id: poll.id, question: poll.question, isPublished: poll.isPublished, createdAt: poll.createdAt, updatedAt: poll.updatedAt, creator: poll.creator, options: poll.options.map(o => ({ id: o.id, text: o.text, votes: o.votes.length })) };
    res.json(transformed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

exports.vote = async (req, res) => {
  const pollId = Number(req.params.id);
  const { userId, optionId } = req.body;
  if (!userId || !optionId) return res.status(400).json({ error: 'userId,optionId required' });
  try {
    const opt = await prisma.pollOption.findUnique({ where: { id: optionId } });
    if (!opt || opt.pollId !== pollId) return res.status(400).json({ error: 'option not part of poll' });

    const vote = await prisma.vote.create({ data: { user: { connect: { id: userId } }, poll: { connect: { id: pollId } }, option: { connect: { id: optionId } } } });

    // recompute counts
    const counts = await prisma.pollOption.findMany({ where: { pollId }, select: { id: true, text: true, votes: { select: { id: true } } } });
    const payload = counts.map(o => ({ id: o.id, text: o.text, votes: o.votes.length }));

    // emit
    try { getIO().to(`poll:${pollId}`).emit('voteUpdate', { pollId, options: payload }); } catch (e) { console.warn('socket emit failed', e.message); }

    res.status(201).json({ success: true });
  } catch (err) {
    console.error(err);
    if (err.code === 'P2002') return res.status(409).json({ error: 'already voted' });
    res.status(500).json({ error: 'server error' });
  }
};

exports.results = async (req, res) => {
  const pollId = Number(req.params.id);
  try {
    const counts = await prisma.pollOption.findMany({ where: { pollId }, select: { id: true, text: true, votes: { select: { id: true } } } });
    res.json(counts.map(o => ({ id: o.id, text: o.text, votes: o.votes.length })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};
