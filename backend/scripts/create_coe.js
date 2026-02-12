require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../src/models/User');
const connectDB = require('../src/config/db');

const createCOE = async () => {
    try {
        await connectDB();

        const email = 'coe@school.com';
        const password = 'password123';

        let user = await User.findOne({ email });

        if (user) {
            user.role = 'coe';
            user.password = password; // Reset password to ensuring we know it
            await user.save();
            console.log(`Updated existing user ${email} to COE role.`);
        } else {
            user = await User.create({
                fullName: 'Examination Controller',
                email,
                password,
                role: 'coe',
                standard: 'staff' // Dummy value if required
            });
            console.log(`Created new COE user: ${email}`);
        }

        console.log(`Credentials:\nEmail: ${email}\nPassword: ${password}`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

createCOE();
