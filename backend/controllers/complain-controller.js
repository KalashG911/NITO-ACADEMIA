const Complain = require('../models/complainSchema.js');
const Student = require('../models/studentSchema.js');
const Teacher = require('../models/teacherSchema.js');

const complainCreate = async (req, res) => {
    try {
        const complain = new Complain(req.body);
        const result = await complain.save();
        res.send(result);
    } catch (err) {
        res.status(500).json(err);
    }
};

const complainList = async (req, res) => {
    try {
        let complains = await Complain.find({ school: req.params.id }).sort({ date: -1 }).lean();
        if (complains.length > 0) {
            const populated = await Promise.all(
                complains.map(async (c) => {
                    if (c.userModel === 'teacher') {
                        const tc = await Teacher.findById(c.user, 'name').lean();
                        return { ...c, user: tc || { name: 'Teacher' }, userModel: 'teacher' };
                    }
                    const st = await Student.findById(c.user, 'name').lean();
                    return { ...c, user: st || { name: 'Student' }, userModel: 'student' };
                })
            );
            res.send(populated);
        } else {
            res.send({ message: "No complains found" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
};

const updateComplainStatus = async (req, res) => {
    try {
        const { status, adminID } = req.body;
        const complain = await Complain.findById(req.params.id);
        if (!complain) {
            return res.status(404).json({ message: "Complaint not found" });
        }
        if (!adminID || complain.school.toString() !== adminID.toString()) {
            return res.status(403).json({ message: "Only the school admin can resolve or reopen complaints." });
        }
        complain.status = status;
        const result = await complain.save();
        res.send(result);
    } catch (err) {
        res.status(500).json(err);
    }
};

module.exports = { complainCreate, complainList, updateComplainStatus };
