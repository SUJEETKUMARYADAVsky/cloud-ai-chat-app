import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import { isDbConnected } from '../config/db.js';
import { createMemoryId, inMemoryStore } from '../utils/inMemoryStore.js';

export const getChats = async (req, res) => {
	try {
		if (!isDbConnected()) {
			const chats = inMemoryStore.chats
				.filter((chat) => chat.owner === req.userId)
				.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

			return res.status(200).json({ chats });
		}

		const chats = await Chat.find({ owner: req.userId })
			.sort({ updatedAt: -1 })
			.populate({
				path: 'lastMessage',
				populate: { path: 'sender', select: 'name email' }
			});

		return res.status(200).json({ chats });
	} catch (error) {
		return res.status(500).json({ message: 'Failed to load chats' });
	}
};

export const getMessages = async (req, res) => {
	try {
		if (!isDbConnected()) {
			const { chatId } = req.params;
			const chat = inMemoryStore.chats.find((item) => item._id === chatId && item.owner === req.userId);
			if (!chat) {
				return res.status(404).json({ message: 'Chat not found' });
			}

			const messages = inMemoryStore.messages.filter((item) => item.chat === chatId);
			return res.status(200).json({ messages });
		}

		const { chatId } = req.params;
		const chat = await Chat.findOne({ _id: chatId, owner: req.userId });

		if (!chat) {
			return res.status(404).json({ message: 'Chat not found' });
		}

		const messages = await Message.find({ chat: chatId })
			.sort({ createdAt: 1 })
			.populate('sender', 'name email');

		return res.status(200).json({ messages });
	} catch (error) {
		return res.status(500).json({ message: 'Failed to load messages' });
	}
};

export const createMessage = async (req, res) => {
	try {
		const { content, chatId } = req.body;

		if (!content || !content.trim()) {
			return res.status(400).json({ message: 'Message content is required' });
		}

		if (!isDbConnected()) {
			let chat = null;

			if (chatId) {
				chat = inMemoryStore.chats.find((item) => item._id === chatId && item.owner === req.userId);
				if (!chat) {
					return res.status(404).json({ message: 'Chat not found' });
				}
			} else {
				chat = inMemoryStore.chats.find((item) => item.owner === req.userId);
				if (!chat) {
					chat = {
						_id: createMemoryId(),
						owner: req.userId,
						participants: [req.userId],
						lastMessage: null,
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString()
					};
					inMemoryStore.chats.push(chat);
				}
			}

			const sender = inMemoryStore.users.find((item) => item.id === req.userId);
			const message = {
				_id: createMemoryId(),
				chat: chat._id,
				sender: {
					id: sender?.id,
					name: sender?.name || 'User',
					email: sender?.email || ''
				},
				content: content.trim(),
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString()
			};

			inMemoryStore.messages.push(message);
			chat.lastMessage = message;
			chat.updatedAt = new Date().toISOString();

			return res.status(201).json({
				chatId: chat._id,
				message
			});
		}

		let chat;

		if (chatId) {
			chat = await Chat.findOne({ _id: chatId, owner: req.userId });
			if (!chat) {
				return res.status(404).json({ message: 'Chat not found' });
			}
		} else {
			chat = await Chat.findOne({ owner: req.userId });
			if (!chat) {
				chat = await Chat.create({
					owner: req.userId,
					participants: [req.userId]
				});
			}
		}

		const message = await Message.create({
			chat: chat._id,
			sender: req.userId,
			content: content.trim()
		});

		chat.lastMessage = message._id;
		await chat.save();

		const populatedMessage = await Message.findById(message._id).populate('sender', 'name email');

		return res.status(201).json({
			chatId: chat._id,
			message: populatedMessage
		});
	} catch (error) {
		return res.status(500).json({ message: 'Failed to create message' });
	}
};
