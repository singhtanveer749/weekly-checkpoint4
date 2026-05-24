import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const dataFilePath = process.env.DATA_FILE_PATH || './data/students.json';

// Student Data Interface
interface Student {
  id: string;
  name: string;
  email: string;
  contactNumber: string;
  gender: string;
  passwordHash: string;
  createdAt: string;
}

// Read students from JSON database file
const getStudents = (): Student[] => {
  const absolutePath = path.resolve(dataFilePath);
  const dir = path.dirname(absolutePath);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(absolutePath)) {
    fs.writeFileSync(absolutePath, JSON.stringify([]));
    return [];
  }

  try {
    const data = fs.readFileSync(absolutePath, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading students database file:', err);
    return [];
  }
};

// Write students back to JSON database file
const saveStudents = (students: Student[]): void => {
  const absolutePath = path.resolve(dataFilePath);
  fs.writeFileSync(absolutePath, JSON.stringify(students, null, 2));
};

// 1. Student Registration Controller (JSON Database Flow)
export const registerStudent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, email, contactNumber, gender, password, confirmPassword } = req.body;

    // Field validation checks
    if (!name || !email || !contactNumber || !gender || !password || !confirmPassword) {
      res.status(400).json({ success: false, message: 'All fields are mandatory!' });
      return;
    }

    if (password !== confirmPassword) {
      res.status(400).json({ success: false, message: 'Password and Confirm Password do not match!' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters long!' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ success: false, message: 'Please provide a valid mail address!' });
      return;
    }

    const students = getStudents();
    const existingStudent = students.find((s) => s.email.toLowerCase() === email.toLowerCase().trim());
    if (existingStudent) {
      res.status(409).json({ success: false, message: 'A student with this mail address is already registered!' });
      return;
    }

    // Password Encryption
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Save Student in local JSON File Database
    const newStudent: Student = {
      id: Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      contactNumber: contactNumber.trim(),
      gender,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    students.push(newStudent);
    saveStudents(students);

    res.status(201).json({
      success: true,
      message: 'Student registered successfully! You can now log in.',
    });
  } catch (error: any) {
    console.error('Registration Error:', error);
    res.status(500).json({ success: false, message: 'An internal server error occurred during registration.' });
  }
};

// 2. Student Login Controller (JSON Database Flow)
export const loginStudent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Please provide both mail address and password!' });
      return;
    }

    const students = getStudents();
    const student = students.find((s) => s.email.toLowerCase() === email.toLowerCase().trim());

    if (!student) {
      res.status(401).json({ success: false, message: 'Invalid mail address or password!' });
      return;
    }

    // Verify Password
    const isMatch = await bcrypt.compare(password, student.passwordHash);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid mail address or password!' });
      return;
    }

    // Generate JWT Token with Student Details Payload
    const jwtPayload = {
      id: student.id,
      name: student.name,
      email: student.email,
      contactNumber: student.contactNumber,
      gender: student.gender,
    };

    const secret = process.env.JWT_SECRET || 'super_secret_school_registration_key_2026';
    const token = jwt.sign(jwtPayload, secret, { expiresIn: '1h' });

    res.status(200).json({
      success: true,
      message: 'Logged in successfully!',
      token,
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        contactNumber: student.contactNumber,
        gender: student.gender,
      },
    });
  } catch (error: any) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'An internal server error occurred during login.' });
  }
};

// 3. Get Authenticated Student Profile Controller
export const getStudentProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.student) {
      res.status(401).json({ success: false, message: 'Unauthorized request!' });
      return;
    }

    res.status(200).json({
      success: true,
      student: req.student,
    });
  } catch (error: any) {
    console.error('Profile Retrieval Error:', error);
    res.status(500).json({ success: false, message: 'An internal server error occurred fetching profile details.' });
  }
};
