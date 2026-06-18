const Lead = require('../models/Lead');
const Note = require('../models/Note');

// GET /api/leads
const getLeads = async (req, res) => {
  try {
    const { search, status, source, sort = '-createdAt', page = 1, limit = 10 } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) query.status = status;
    if (source) query.source = source;

    const total = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), leads });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/leads/:id
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });

    const notes = await Note.find({ leadId: lead._id }).sort('-createdAt');
    res.json({ success: true, lead, notes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/leads
const createLead = async (req, res) => {
  try {
    const { name, email, phone, company, source, status, notes } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }

    const lead = await Lead.create({
      name, email, phone, company, source, status, notes,
      statusHistory: [{ status: status || 'New' }],
    });

    res.status(201).json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/leads/:id
const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });

    // Track status change history
    if (req.body.status && req.body.status !== lead.status) {
      lead.statusHistory.push({ status: req.body.status });
    }

    Object.assign(lead, req.body);
    await lead.save();

    res.json({ success: true, lead });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/leads/:id
const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });

    await Note.deleteMany({ leadId: lead._id });
    await lead.deleteOne();

    res.json({ success: true, message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/leads/stats/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const total = await Lead.countDocuments();
    const newLeads = await Lead.countDocuments({ status: 'New' });
    const contacted = await Lead.countDocuments({ status: 'Contacted' });
    const qualified = await Lead.countDocuments({ status: 'Qualified' });
    const converted = await Lead.countDocuments({ status: 'Converted' });
    const lost = await Lead.countDocuments({ status: 'Lost' });

    // Lead source distribution
    const sourceStats = await Lead.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Monthly growth (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyGrowth = await Lead.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Recent leads
    const recentLeads = await Lead.find().sort('-createdAt').limit(5);

    res.json({
      success: true,
      stats: { total, newLeads, contacted, qualified, converted, lost },
      sourceStats,
      monthlyGrowth,
      recentLeads,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getLeads, getLeadById, createLead, updateLead, deleteLead, getDashboardStats };
