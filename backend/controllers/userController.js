import bcrypt from "bcryptjs";
import User from "../models/userModel";

export const signUp = async (req, res) => {
    try {
        const { firstName, lastName, email, password, phoneNumber } = req.body

        if (!firstName || !lastName || !email || !password || !phoneNumber) {
            return res.status(400).json({ success: false, message: 'All Field are required' });
        }

        const existingUser = await User.find({
            $or: [{ email }, { phoneNumber }]
        });

        if (existingUser.length > 0) {
            return res.status(400).json({ sucess: false, message: 'Email or phoneNumber already exist' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            firstName,
            lastName,
            email,
            password: hashedPassword,
            phoneNumber
        });

        await newUser.save()

        return res.status(201).json({
            success: true,
            message: 'User registered successfully.',
            user: newUser
        })


    } catch (error) {
        console.log('Error in SignUp', error)
        return res.status(500).json({ success: false, message: 'Internal server error' })

    };
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({success:false, message:'Email and Password are required'})
        }

        const user = await User.findOne({email});
        if(!user){
            return res.status(404).json({success:false, message:'User not found'})
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(400).json({success:false , message:"Invalid Credentials"})
        }
        return res.status(200).json({success:true, message:'Login Successfully'})

    } catch (error) {
        console.error('Error in Login:', error);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
}
