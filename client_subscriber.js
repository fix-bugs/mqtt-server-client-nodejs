const mqtt = require('mqtt');
const port = 1883;
const client = mqtt.connect(`mqtt://127.0.0.1:${port}`);

client.on('connect', () => {
    console.log('Subscriber connected to broker');
    client.subscribe('/api/v1/realtimeData', (err) => {
        if (!err) {
            console.log('Subscribed to tower/data');
        } else {
            console.error('Subscribe error:', err);
        }
    });
});

client.on('error', (err) => {
    console.error('Subscriber error:', err);
});

client.on('message', (topic, message) => {
    // message is Buffer
    console.log(`Received message on topic ${topic}:`);
    const data = JSON.parse(message.toString());
    console.log(JSON.stringify(data, null, 2));
});

// Graceful shutdown handling
function handleShutdown() {
    console.log('\nGracefully shutting down MQTT Subscriber...');
    
    client.end(false, () => {
        console.log('MQTT client closed');
        process.exit(0);
    });

    // Force exit if shutdown takes too long
    setTimeout(() => {
        console.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
    }, 5000);
}

process.on('SIGINT', handleShutdown);
process.on('SIGTERM', handleShutdown);
