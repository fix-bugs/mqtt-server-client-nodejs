# MQTT Test Project

这是一个基于 Node.js 的轻量级 MQTT 仿真项目，包含一个集成的 MQTT Broker、模拟数据发布者以及一个数据订阅者示例。

## 功能特性

1.  **MQTT Broker (server.js)**:
    *   内置高性能 MQTT Broker (基于 Aedes)。
    *   监听 `1883` 端口，支持多个客户端连接。
2.  **数据模拟仿真**:
    *   Broker 内部包含一个自动发布者，每隔 2 秒生成一次模拟的塔吊/起重机数据（包含坐标、高度、风速、负载等丰富信息）。
    *   数据以 JSON 格式发布到 `tower/data` 主题。
3.  **数据订阅 (client_subscriber.js)**:
    *   独立的订阅者示例，连接到本地 Broker 并实时打印接收到的模拟数据。
4.  **优雅停机 (Graceful Shutdown)**:
    *   支持 `Ctrl+C` (SIGINT) 和 SIGTERM 信号。
    *   停止时会自动清理定时器、关闭 MQTT 客户端、关闭 Broker 和 TCP 服务器，确保资源完全释放。

## 技术栈

*   **Runtime**: [Node.js](https://nodejs.org/)
*   **MQTT Broker**: [Aedes](https://github.com/moscajs/aedes) - 裸机性能极高的 MQTT 代理。
*   **MQTT Client**: [MQTT.js](https://github.com/mqttjs/MQTT.js) - 客户端库，用于发布和订阅。
*   **Language**: JavaScript (CommonJS)

## 如何使用

### 1. 安装依赖

在项目根目录下运行：

```bash
npm install
```

### 2. 启动 MQTT Broker 和模拟发布者

运行以下命令启动服务端：

```bash
node server.js
```

启动后，你会看到类似如下的输出：
```text
MQTT Broker started and listening on port 1883
Internal publisher connected to broker
Published to /api/v1/realtimeData
```

### 3. 启动数据订阅者

打开一个新的终端窗口，运行：

```bash
node client_subscriber.js
```

订阅者会连接到 Broker 并开始接收实时生成的 JSON 数据。

### 4. 停止服务

在任意终端中按下 `Ctrl+C`。程序会执行优雅关闭逻辑：

```text
Gracefully shutting down MQTT Broker...
Stopped internal publisher interval
Internal MQTT client closed
Aedes broker closed
TCP server closed
```

## 数据格式示例

发布到 `/api/v1/realtimeData` 的数据结构示例如下：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "height": "45.23",
    "incline": "1.20",
    "loadPercent": "85.00",
    "timestamp": 1716712345678,
    "sn": "SNABC123",
    "tower_name": "Tower_1"
    ...
  }
}
```
