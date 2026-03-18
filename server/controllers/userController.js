import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { inMemoryStore } from '../utils/inMemoryStore.js';

export const getProfile = async (req, res) => {
	try {
		if (!isDbConnected()) {
			const user = inMemoryStore.users.find((item) => item.id === req.userId);
			if (!user) {
				return res.status(404).json({ message: 'User not found' });
			}

			return res.status(200).json({
				user: {
					id: user.id,
					name: user.name,
					email: user.email
				}
			});
		}

		const user = await User.findById(req.userId).select('-password');

		if (!user) {
			return res.status(404).json({ message: 'User not found' });
		}

		return res.status(200).json({ user });
	} catch (error) {
		return res.status(500).json({ message: 'Failed to load profile' });
	}
};
