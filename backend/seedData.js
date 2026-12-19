const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const Admin = require("./models/adminSchema");
const Sclass = require("./models/sclassSchema");
const Subject = require("./models/subjectSchema");
const Teacher = require("./models/teacherSchema");
const Student = require("./models/studentSchema");
const Notice = require("./models/noticeSchema");
const Complain = require("./models/complainSchema");

// Optional related schemas if present
let Assignment, AssignmentSubmission, Quiz, QuizResult, LabGroup;
try { Assignment = require("./models/assignmentSchema"); } catch (e) {}
try { AssignmentSubmission = require("./models/assignmentSubmissionSchema"); } catch (e) {}
try { Quiz = require("./models/quizSchema"); } catch (e) {}
try { QuizResult = require("./models/quizResultSchema"); } catch (e) {}
try { LabGroup = require("./models/labGroupSchema"); } catch (e) {}

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/smsproject";

async function seedDatabase() {
    try {
        console.log("Connecting to MongoDB at:", MONGO_URL);
        await mongoose.connect(MONGO_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log("MongoDB connection established.");

        // Clear existing collections
        console.log("Clearing existing data...");
        await Admin.deleteMany({});
        await Sclass.deleteMany({});
        await Subject.deleteMany({});
        await Teacher.deleteMany({});
        await Student.deleteMany({});
        await Notice.deleteMany({});
        await Complain.deleteMany({});

        if (Assignment) await Assignment.deleteMany({});
        if (AssignmentSubmission) await AssignmentSubmission.deleteMany({});
        if (Quiz) await Quiz.deleteMany({});
        if (QuizResult) await QuizResult.deleteMany({});
        if (LabGroup) await LabGroup.deleteMany({});

        // 1. Create 1 Admin
        console.log("Creating 1 Admin...");
        const admin = await Admin.create({
            name: "David Anderson",
            email: "admin@school.com",
            password: "zxc",
            schoolName: "Delhi Public School",
            role: "Admin"
        });
        console.log(`Admin created: ${admin.name} (${admin.email})`);

        // 2. Create 2 Classes
        console.log("Creating 2 Classes...");
        const class10 = await Sclass.create({
            sclassName: "Class 10",
            school: admin._id
        });

        const class12 = await Sclass.create({
            sclassName: "Class 12",
            school: admin._id
        });
        console.log(`Classes created: ${class10.sclassName}, ${class12.sclassName}`);

        // 3. Create 4 Subjects (2 for Class 10, 2 for Class 12)
        console.log("Creating 4 Subjects...");
        const subMath = await Subject.create({
            subName: "Mathematics",
            subCode: "MTH101",
            sessions: "30",
            sclassName: class10._id,
            school: admin._id
        });

        const subScience = await Subject.create({
            subName: "Science",
            subCode: "SCI101",
            sessions: "30",
            sclassName: class10._id,
            school: admin._id
        });

        const subPhysics = await Subject.create({
            subName: "Physics",
            subCode: "PHY121",
            sessions: "32",
            sclassName: class12._id,
            school: admin._id
        });

        const subChemistry = await Subject.create({
            subName: "Chemistry",
            subCode: "CHM121",
            sessions: "28",
            sclassName: class12._id,
            school: admin._id
        });
        console.log(`Subjects created: ${subMath.subName}, ${subScience.subName}, ${subPhysics.subName}, ${subChemistry.subName}`);

        // 4. Create 3 Teachers
        console.log("Creating 3 Teachers...");
        const salt = await bcrypt.genSalt(10);
        const teacherHashedPassword = await bcrypt.hash("zxc", salt);

        const teacher1 = await Teacher.create({
            name: "Tony Stark",
            email: "tony@12",
            password: teacherHashedPassword,
            role: "Teacher",
            school: admin._id,
            teachSclass: class10._id,
            teachSubject: subMath._id
        });

        const teacher2 = await Teacher.create({
            name: "Bruce Banner",
            email: "bruce@12",
            password: teacherHashedPassword,
            role: "Teacher",
            school: admin._id,
            teachSclass: class10._id,
            teachSubject: subScience._id
        });

        const teacher3 = await Teacher.create({
            name: "Stephen Strange",
            email: "strange@12",
            password: teacherHashedPassword,
            role: "Teacher",
            school: admin._id,
            teachSclass: class12._id,
            teachSubject: subPhysics._id
        });

        // Link teachers to subjects
        await Subject.findByIdAndUpdate(subMath._id, { teacher: teacher1._id });
        await Subject.findByIdAndUpdate(subScience._id, { teacher: teacher2._id });
        await Subject.findByIdAndUpdate(subPhysics._id, { teacher: teacher3._id });
        console.log(`Teachers created: ${teacher1.name}, ${teacher2.name}, ${teacher3.name}`);

        // 5. Create 10 Students (5 in Class 10, 5 in Class 12)
        console.log("Creating 10 Students...");
        const studentHashedPassword = await bcrypt.hash("zxc", salt);

        const studentsData = [
            // Class 10 students
            { name: "Dipesh Awasthi", rollNum: 1, sclass: class10._id, subjects: [subMath._id, subScience._id] },
            { name: "Aarav Sharma", rollNum: 2, sclass: class10._id, subjects: [subMath._id, subScience._id] },
            { name: "Priya Patel", rollNum: 3, sclass: class10._id, subjects: [subMath._id, subScience._id] },
            { name: "Rohan Gupta", rollNum: 4, sclass: class10._id, subjects: [subMath._id, subScience._id] },
            { name: "Ananya Singh", rollNum: 5, sclass: class10._id, subjects: [subMath._id, subScience._id] },
            // Class 12 students
            { name: "Vikram Malhotra", rollNum: 101, sclass: class12._id, subjects: [subPhysics._id, subChemistry._id] },
            { name: "Sneha Reddy", rollNum: 102, sclass: class12._id, subjects: [subPhysics._id, subChemistry._id] },
            { name: "Karan Verma", rollNum: 103, sclass: class12._id, subjects: [subPhysics._id, subChemistry._id] },
            { name: "Isha Kapoor", rollNum: 104, sclass: class12._id, subjects: [subPhysics._id, subChemistry._id] },
            { name: "Rahul Mehra", rollNum: 105, sclass: class12._id, subjects: [subPhysics._id, subChemistry._id] }
        ];

        const createdStudents = [];
        for (const data of studentsData) {
            const student = await Student.create({
                name: data.name,
                rollNum: data.rollNum,
                password: studentHashedPassword,
                sclassName: data.sclass,
                school: admin._id,
                role: "Student",
                examResult: [
                    { subName: data.subjects[0], marksObtained: 85 },
                    { subName: data.subjects[1], marksObtained: 90 }
                ],
                attendance: [
                    { date: new Date("2026-11-01"), status: "Present", subName: data.subjects[0] },
                    { date: new Date("2026-11-02"), status: "Present", subName: data.subjects[0] },
                    { date: new Date("2026-11-01"), status: "Present", subName: data.subjects[1] },
                    { date: new Date("2026-11-02"), status: "Absent", subName: data.subjects[1] }
                ]
            });
            createdStudents.push(student);
        }
        console.log(`Created ${createdStudents.length} students.`);

        // 6. Create 2 Notices
        console.log("Creating 2 Notices...");
        const notice1 = await Notice.create({
            title: "Annual Sports Day 2026",
            details: "The Annual Sports Day will take place on November 25. All students are encouraged to register for athletic competitions.",
            date: new Date("2026-11-25"),
            school: admin._id
        });

        const notice2 = await Notice.create({
            title: "Mid-Term Examination Schedule",
            details: "Mid-Term examinations for all classes will commence on December 1, 2026. Detailed schedules are posted on the notice board.",
            date: new Date("2026-12-01"),
            school: admin._id
        });
        console.log(`Notices created: "${notice1.title}" and "${notice2.title}"`);

        // 7. Create 2 Complaints
        console.log("Creating 2 Complaints...");
        const complain1 = await Complain.create({
            user: createdStudents[0]._id, // Dipesh Awasthi
            date: new Date("2026-11-01"),
            complaint: "The classroom projector in Class 10 is flickering during lectures.",
            school: admin._id
        });

        const complain2 = await Complain.create({
            user: createdStudents[5]._id, // Vikram Malhotra
            date: new Date("2026-11-02"),
            complaint: "Need additional copies of reference books in the secondary school library.",
            school: admin._id
        });
        console.log(`Complaints created by ${createdStudents[0].name} and ${createdStudents[5].name}.`);

        // 8. Create Lab Groups
        if (LabGroup) {
            console.log("Creating Lab Groups...");
            const group1 = await LabGroup.create({
                groupName: "Robotics & AI Lab Group",
                sclassName: class10._id,
                school: admin._id,
                students: [createdStudents[0]._id, createdStudents[1]._id, createdStudents[2]._id]
            });
            const group2 = await LabGroup.create({
                groupName: "Environmental Science Lab Group",
                sclassName: class10._id,
                school: admin._id,
                students: [createdStudents[3]._id, createdStudents[4]._id]
            });
            const group3 = await LabGroup.create({
                groupName: "Quantum Physics Lab Group",
                sclassName: class12._id,
                school: admin._id,
                students: [createdStudents[5]._id, createdStudents[6]._id, createdStudents[7]._id]
            });
            const group4 = await LabGroup.create({
                groupName: "Bio-Chemistry Research Lab Group",
                sclassName: class12._id,
                school: admin._id,
                students: [createdStudents[8]._id, createdStudents[9]._id]
            });

            // Assign students to lab groups
            await Student.updateMany({ _id: { $in: [createdStudents[0]._id, createdStudents[1]._id, createdStudents[2]._id] } }, { $set: { labGroup: group1._id } });
            await Student.updateMany({ _id: { $in: [createdStudents[3]._id, createdStudents[4]._id] } }, { $set: { labGroup: group2._id } });
            await Student.updateMany({ _id: { $in: [createdStudents[5]._id, createdStudents[6]._id, createdStudents[7]._id] } }, { $set: { labGroup: group3._id } });
            await Student.updateMany({ _id: { $in: [createdStudents[8]._id, createdStudents[9]._id] } }, { $set: { labGroup: group4._id } });
            console.log("Lab groups created and assigned.");
        }

        console.log("\n================ DUMMY DATABASE SUMMARY ================");
        console.log(`Admins:      ${await Admin.countDocuments()}`);
        console.log(`Classes:     ${await Sclass.countDocuments()}`);
        console.log(`Subjects:    ${await Subject.countDocuments()}`);
        console.log(`Teachers:    ${await Teacher.countDocuments()}`);
        console.log(`Students:    ${await Student.countDocuments()}`);
        console.log(`Notices:     ${await Notice.countDocuments()}`);
        console.log(`Complaints:  ${await Complain.countDocuments()}`);
        if (LabGroup) console.log(`Lab Groups:  ${await LabGroup.countDocuments()}`);
        console.log("========================================================\n");

        console.log("Database seeded successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Error during seeding:", error);
        process.exit(1);
    }
}

seedDatabase();

