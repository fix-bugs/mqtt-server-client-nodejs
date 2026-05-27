const { Aedes } = require('aedes');
const mqtt = require('mqtt');
const port = 1883;

let aedes;
let server;
let client;
let publishInterval;

// Function to generate random data based on the schema
function generateRandomData() {
    return {
        code: 200,
        message: "success",
        data: {
            height: (Math.random() * 100).toFixed(2),
            incline: (Math.random() * 10).toFixed(2),
            loadPercent: (Math.random() * 100).toFixed(2),
            luff: (Math.random() * 50).toFixed(2),
            turn: (Math.random() * 360).toFixed(2),
            lift: (Math.random() * 100).toFixed(2),
            windSpeed: (Math.random() * 20).toFixed(2),
            timestamp: Date.now(),
            liftGear: Math.floor(Math.random() * 5),
            luffGear: Math.floor(Math.random() * 5),
            turnGear: Math.floor(Math.random() * 5),
            load: (Math.random() * 50).toFixed(2),
            solenoid_status: Math.random() > 0.5 ? 1 : 0,
            towerRemoteOperator: "Operator_" + Math.floor(Math.random() * 10),
            arm_thick: (Math.random() * 2).toFixed(2),
            balance_arm_length: (20 + Math.random() * 10).toFixed(2),
            crane_arm_length: (40 + Math.random() * 20).toFixed(2),
            bob_weight_dist: (Math.random() * 5).toFixed(2),
            coord_x: (Math.random() * 1000).toFixed(2),
            coord_y: (Math.random() * 1000).toFixed(2),
            hook_height: (Math.random() * 50).toFixed(2),
            max_luff_length: (50 + Math.random() * 10).toFixed(2),
            min_lift_height: (Math.random() * 5).toFixed(2),
            sn: "SN" + Math.random().toString(36).substr(2, 9).toUpperCase(),
            standard_height: (Math.random() * 200).toFixed(2),
            standard_length: (Math.random() * 5).toFixed(2),
            tower_height: (Math.random() * 150).toFixed(2),
            tower_name: "Tower_" + Math.floor(Math.random() * 5),
            tower_peak_height: (Math.random() * 10).toFixed(2),
            ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
            port: 8000 + Math.floor(Math.random() * 1000),
            username: "admin",
            password: "password" + Math.floor(Math.random() * 100),
            pos: "Position_" + Math.floor(Math.random() * 3),
            company: "Manufacturer_" + String.fromCharCode(65 + Math.floor(Math.random() * 5)),
            dat_file: "/data/logs/height_" + Date.now() + ".dat",
            pcd_file: "/data/pointcloud/pcd_" + Date.now() + ".pcd",
            jpg_file: "/data/images/map_" + Date.now() + ".jpg",
            broadcast_code: "BC_" + Math.random().toString(36).substr(2, 6).toUpperCase(),
            dis_to_arm_bottom: (Math.random() * 2).toFixed(2)
        }
    };
}

async function startServer() {
    // Correct way to create Aedes broker in v1.x
    aedes = await Aedes.createBroker();
    server = require('net').createServer(aedes.handle);

    server.listen(port, function () {
        console.log(`MQTT Broker started and listening on port ${port}`);
        
        // Connect internal client only after server is listening
        client = mqtt.connect(`mqtt://127.0.0.1:${port}`);

        client.on('connect', () => {
            console.log('Internal publisher connected to broker');
            
            publishInterval = setInterval(() => {
                const payload = generateRandomData();
                const topic = '/api/v1/realtimeData';
                client.publish(topic, JSON.stringify(payload), { qos: 0 }, (err) => {
                    if (err) {
                        console.error('Publish error:', err);
                    } else {
                        console.log(`Published to ${topic}, clientId: ${client ? client.id : 'unknown'}`);
                    }
                });
            }, 2000);
        });

        client.on('error', (err) => {
            console.error('Publisher error:', err);
        });
    });

    aedes.on('client', function (client) {
        console.log('New client connected:', client ? client.id : 'unknown');
    });

    aedes.on('subscribe', function (subscriptions, client) {
        console.log('MQTT client \x1b[32m' + (client ? client.id : 'unknown') + '\x1b[0m subscribed to topics: ' + subscriptions.map(s => s.topic).join('\n'), 'from broker', aedes.id);
    });
}

// Graceful shutdown handling
async function handleShutdown() {
    console.log('\n[Shutdown] Signal received. Starting graceful shutdown...');
    
    // Set a fallback timer to force exit
    const forceExitTimer = setTimeout(() => {
        console.error('[Shutdown] Forcefully shutting down due to timeout (5s)');
        process.exit(1);
    }, 5000);
    forceExitTimer.unref(); // Don't let the timer keep the process alive

    try {
        if (publishInterval) {
            clearInterval(publishInterval);
            console.log('[Shutdown] Stopped internal publisher interval');
        }

        if (client) {
            console.log('[Shutdown] Closing internal MQTT client...');
            client.end(true); // Force close client
        }

        if (aedes) {
            console.log('[Shutdown] Closing Aedes broker...');
            await aedes.close();
            console.log('[Shutdown] Aedes broker closed');
        }
        
        if (server) {
            console.log('[Shutdown] Closing TCP server...');
            server.close(() => {
                console.log('[Shutdown] TCP server closed');
                clearTimeout(forceExitTimer);
                process.exit(0);
            });
        } else {
            clearTimeout(forceExitTimer);
            process.exit(0);
        }
    } catch (err) {
        console.error('[Shutdown] Error during shutdown:', err);
        process.exit(1);
    }
}

console.log('Registering shutdown handlers...');
process.on('SIGINT', () => {
    console.log('SIGINT received');
    handleShutdown();
});
process.on('SIGTERM', () => {
    console.log('SIGTERM received');
    handleShutdown();
});

startServer().catch(err => {
    console.error('Failed to start MQTT server:', err);
    process.exit(1);
});
