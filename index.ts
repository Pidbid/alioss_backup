import 'dotenv/config';
import minimist from 'minimist'

const OSS = require('ali-oss');
const path = require('path');

interface CliArgs {
    local: string
    key: string | undefined
}

const client = new OSS({
    region: 'oss-cn-hangzhou',
    accessKeyId: process.env.OSS_ACCESS_KEY_ID,
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
    authorizationV4: true,
    bucket: process.env.OSS_BUCKET,
});

async function upload(localFilePath: string, objectKey: string | undefined) {
    const now = new Date()
    const formatter = new Intl.DateTimeFormat("zh-CN", {
        timeZone: "Asia/Shanghai",
        year: 'numeric',
        month: '2-digit'
    })

    const ossObjectKey = objectKey ? objectKey : path.basename(localFilePath)
    const ossPath = `${formatter.format(now)}/${ossObjectKey}`
    const headers = {
        'x-oss-storage-class': 'Standard',
        'x-oss-object-acl': 'private',
        'Content-Disposition': 'attachment',
        // 设置Object的标签，可同时设置多个标签
        'x-oss-tagging': `Tag1=${ossObjectKey}`,
        // 指定PutObject操作时是否覆盖同名目标Object。此处设置为true，表示禁止覆盖同名Object
        'x-oss-forbid-overwrite': 'true',
    };

    try {
        const key = ossPath; // OSS中的文件路径
        // 将本地文件上传到OSS指定路径
        const result = await client.put(key, localFilePath, { headers });
        console.log(`文件上传完成: ${localFilePath} -> ${key}`);
        console.log('上传结果:', result);
        return result
    } catch (err) {
        console.log('上传失败，详细信息如下:');
        console.error(err);
        return;
    }
}


async function main() {
    const args = minimist<CliArgs>(process.argv.slice(2), { alias: { l: 'local', k: 'key' }, string: ['local', 'key'] })
    const argLocal = args.local
    const argKey = args.key
    if (!argLocal) {
        console.warn("必须提供本地路径")
    }
    await upload(argLocal, argKey)
}

// 执行主函数
main().catch(console.error);