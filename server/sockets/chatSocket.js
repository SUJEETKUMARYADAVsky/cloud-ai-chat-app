const chatSocket = (io) => {
	io.on('connection', (socket) => {
		console.log('Socket connected:', socket.id);

		socket.on('chat:message', (payload) => {
			io.emit('chat:message', payload);
		});

		socket.on('disconnect', () => {
			console.log('Socket disconnected:', socket.id);
		});
	});
};

export default chatSocket;
