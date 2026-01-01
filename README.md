## EdgeOne 边缘KV存储的接口抽象

利用Edge Function的KV持久化能力，实现一个轻量级的，无服务器的Key-Value存储接口抽象。

该项目是 https://github.com/dreamreflex/serverlesslize 的一个实现实例

## 路由定义

1. `/` 根目录不允许访问，给出404或者Method not allowed
2. GET `/api/<key>` 获取KV值
3. POST `/api/<key>` 存储KV值， 要求Body为JSON格式，新建行为，如果key存在则不允许新建
4. DELETE `/api/<key>` 删除KV值
5. OPTIONS `/api/<key>` 预检请求，返回200
6. PUT `/api/<key>` 更新KV值， 要求Body为JSON格式，覆盖行为，key不存在则报错

## 验证方式

校验HTTP头部是否包含`X-KV-KEY`字段，值从环境变量中获取该值

## Configuration / 配置说明

### 1. Environment Variables / 环境变量

在 EdgeOne Pages 控制台或 `.env` (本地开发) 中设置：

- `KV_AUTH_SECRET`: 用于验证请求的密钥 (对应 HTTP Header `X-KV-KEY`)

### 2. KV Namespace Binding / KV 命名空间绑定

本项目使用自动注入的 KV 变量 `debugvar`。请确保在 EdgeOne Pages 控制台的 Functions 设置中，绑定一个 KV Namespace，并将变量名设置为 `debugvar`。

- Variable Name (变量名): `debugvar`

## Usage Examples / 使用示例

Assuming your domain is `https://your-project.edgeone.app` and `KV_AUTH_SECRET` is `mysecret`.

### 1. Create (POST)
```bash
curl -X POST https://your-project.edgeone.app/api/user1 \
  -H "X-KV-KEY: mysecret" \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "age": 30}'
```

### 2. Read (GET)
```bash
curl -X GET https://your-project.edgeone.app/api/user1 \
  -H "X-KV-KEY: mysecret"
```

### 3. Update (PUT)
```bash
curl -X PUT https://your-project.edgeone.app/api/user1 \
  -H "X-KV-KEY: mysecret" \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "age": 31}'
```

### 4. Delete (DELETE)
```bash
curl -X DELETE https://your-project.edgeone.app/api/user1 \
  -H "X-KV-KEY: mysecret"
```

## License / 许可证

MIT License