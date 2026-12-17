import {getCollection} from 'astro:content';
export const channels=[{id:'ai',label:'AI',detail:'工具试用、自动化与真实边界。'},{id:'ops',label:'运维',detail:'故障排查、监控与交付。'},{id:'life',label:'生活',detail:'下班后的观察与小实验。'}] as const;
export const posts = async () => (await getCollection('blog', ({data})=>!data.draft)).sort((a,b)=>b.data.date.valueOf()-a.data.date.valueOf());
export const dates = new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',dateStyle:'medium'});
export const sitePath = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
