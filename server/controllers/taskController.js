const Task = require('../models/Task');
const fs = require('fs');
const path = require('path');
const TASK_UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'tasks');

const removeUploadedFiles = (files = []) => {
  files.forEach((file) => fs.promises.unlink(file.path).catch(() => {}));
};

exports.createTask = async (req, res) => {
  try {
    const mentorId = req.user.role === 'Mentor' ? req.user._id : req.body.mentorId;
    const task = await Task.create({ ...req.body, mentorId });
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Unable to create task', error: error.message });
  }
};

exports.getTasks = async (req, res) => {
  const filter = {};
  if (req.user.role === 'Mentor') filter.mentorId = req.user._id;
  if (req.user.role === 'Intern') filter.internId = req.user._id;
  const tasks = await Task.find(filter).populate('mentorId', 'name email').populate('internId', 'name email').sort({ createdAt: -1 });
  res.json({ tasks, count: tasks.length });
};

exports.getTask = async (req, res) => {
  const task = await Task.findById(req.params.id).populate('mentorId', 'name email').populate('internId', 'name email');
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json({ task });
};

exports.updateTask = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  if (req.user.role === 'Mentor' && task.mentorId.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'You can update only your tasks' });
  if (req.user.role === 'Intern' && task.internId.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'You can update only assigned tasks' });
  if (['Intern', 'Mentor'].includes(req.user.role) && req.body.status === 'Completed' && task.evidence.length === 0) {
    return res.status(400).json({ message: 'Upload at least one PDF or image before marking this task completed' });
  }
  if (req.user.role === 'Mentor' && req.body.marks !== undefined && task.evidence.length === 0) {
    return res.status(400).json({ message: 'The intern must submit evidence before you can mark this task' });
  }

  const allowedForIntern = ['status', 'completionNotes'];
  const allowedForMentor = ['status', 'marks', 'reviewComments'];
  const allowedFields = req.user.role === 'Intern'
    ? allowedForIntern
    : req.user.role === 'Mentor'
      ? allowedForMentor
      : null;
  const updateData = allowedFields
    ? Object.fromEntries(Object.entries(req.body).filter(([key]) => allowedFields.includes(key)))
    : req.body;

  const updated = await Task.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
  res.json({ message: 'Task updated successfully', task: updated });
};

exports.uploadEvidence = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      removeUploadedFiles(req.files);
      return res.status(404).json({ message: 'Task not found' });
    }
    if (task.internId.toString() !== req.user._id.toString()) {
      removeUploadedFiles(req.files);
      return res.status(403).json({ message: 'You can upload evidence only to your assigned tasks' });
    }
    if (!req.files?.length) return res.status(400).json({ message: 'Select at least one PDF or image to upload' });

    const evidence = req.files.map((file) => ({
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size
    }));
    task.evidence.push(...evidence);
    await task.save();
    res.status(201).json({ message: 'Evidence uploaded successfully', evidence: task.evidence });
  } catch (error) {
    removeUploadedFiles(req.files);
    res.status(500).json({ message: 'Unable to upload evidence', error: error.message });
  }
};

exports.downloadEvidence = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const isIntern = req.user.role === 'Intern' && task.internId.toString() === req.user._id.toString();
    const isMentor = req.user.role === 'Mentor' && task.mentorId.toString() === req.user._id.toString();
    if (req.user.role !== 'Admin' && !isIntern && !isMentor) {
      return res.status(403).json({ message: 'You cannot access evidence for this task' });
    }

    const evidence = task.evidence.find((file) => file.filename === req.params.filename);
    if (!evidence) return res.status(404).json({ message: 'Evidence file not found' });
    res.download(path.join(TASK_UPLOAD_DIR, evidence.filename), evidence.originalName);
  } catch (error) {
    res.status(500).json({ message: 'Unable to download evidence', error: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role === 'Mentor' && task.mentorId.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'You can delete only your tasks' });
  await task.deleteOne();
  res.json({ message: 'Task deleted successfully' });
};

exports.getInternTasks = async (req, res) => {
  const tasks = await Task.find({ internId: req.params.internId }).populate('mentorId', 'name email').populate('internId', 'name email');
  res.json({ tasks, count: tasks.length });
};

exports.getMentorTasks = async (req, res) => {
  const tasks = await Task.find({ mentorId: req.params.mentorId }).populate('mentorId', 'name email').populate('internId', 'name email');
  res.json({ tasks, count: tasks.length });
};
