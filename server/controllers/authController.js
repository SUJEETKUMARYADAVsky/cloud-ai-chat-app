import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { isDbConnected } from '../config/db.js';
import { createMemoryId, inMemoryStore } from '../utils/inMemoryStore.js';

export const register = async (req, res) => {
	try {
		const { name, email, password } = req.body;

		if (!name || !email || !password) {
			return res.status(400).json({ message: 'Name, email, and password are required' });
		}

		if (!isDbConnected()) {
			const existingMemoryUser = inMemoryStore.users.find((item) => item.email === email.toLowerCase());
			if (existingMemoryUser) {
				return res.status(409).json({ message: 'Email already in use' });
			}

			const hashedPassword = await bcrypt.hash(password, 10);
			const user = {
				id: createMemoryId(),
				name,
				email: email.toLowerCase(),
				password: hashedPassword
			};

			inMemoryStore.users.push(user);

			const token = generateToken({ id: user.id });
			return res.status(201).json({
				message: 'Registered successfully',
				token,
				user: {
					id: user.id,
					name: user.name,
					email: user.email
				}
			});
		}

		const existingUser = await User.findOne({ email: email.toLowerCase() });
		if (existingUser) {
			return res.status(409).json({ message: 'Email already in use' });
		}

		const hashedPassword = await bcrypt.hash(password, 10);
		const user = await User.create({
			name,
			email: email.toLowerCase(),
			password: hashedPassword
		});

		const token = generateToken({ id: user._id.toString() });

		return res.status(201).json({
			message: 'Registered successfully',
			token,
			user: {
				id: user._id,
				name: user.name,
				email: user.email
			}
		});
	} catch (error) {
		return res.status(500).json({ message: 'Registration failed' });
	}
};

export const login = async (req, res) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({ message: 'Email and password are required' });
		}

		if (!isDbConnected()) {
			const user = inMemoryStore.users.find((item) => item.email === email.toLowerCase());
			if (!user) {
				return res.status(401).json({ message: 'Invalid credentials' });
			}

			const isPasswordValid = await bcrypt.compare(password, user.password);
			if (!isPasswordValid) {
				return res.status(401).json({ message: 'Invalid credentials' });
			}

			const token = generateToken({ id: user.id });
			return res.status(200).json({
				message: 'Logged in successfully',
				token,
				user: {
					id: user.id,
					name: user.name,
					email: user.email
				}
			});
		}

		const user = await User.findOne({ email: email.toLowerCase() });
		if (!user) {
			return res.status(401).json({ message: 'Invalid credentials' });
		}

		const isPasswordValid = await bcrypt.compare(password, user.password);
		if (!isPasswordValid) {
			return res.status(401).json({ message: 'Invalid credentials' });
		}

		const token = generateToken({ id: user._id.toString() });

		return res.status(200).json({
			message: 'Logged in successfully',
			token,
			user: {
				id: user._id,
				name: user.name,
				email: user.email
			}
		});
	} catch (error) {
		return res.status(500).json({ message: 'Login failed' });
	}
};
