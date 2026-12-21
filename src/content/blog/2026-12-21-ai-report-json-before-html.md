---
title: "AI 日报有标题却没数据？先验 JSON，再渲染 HTML"
description: "用七个合成输入区分 JSON 格式问题、字段缺失和合法的零值，让坏数据在生成页面之前就报错。"
date: "2026-12-21"
category: "AI"
tags: ["AI 工作流", "结构化输出", "报表"]
draft: false
---

自动日报能打开，标题也在，正文却是空的。先别急着换个更大的模型。**页面能打开，不等于数据到了。** 如果让模型每次同时写数据、HTML 和图表代码，那一张空白报表就有好几个可能的出错点。排查第一步，是把「生成数据」和「生成页面」拆开。

## 先查三道边界

先在**同一次运行**里，对照上游实际输出和下游实际收到的字段。上游有值、下游为空，先查变量绑定和字段路径；值确实传到了，再按下面三步查。用 Dify 时，可以打开对应节点的 [Last Run 日志](https://docs.dify.ai/en/quick-start)核对。

1. **模型输出能解析吗？** 对原始输出做 `JSON.parse`。真的是半截 JSON，就先核对接口返回的结束原因（如果有）和工作流节点有没有拿到同一份完整响应。仅凭解析失败，不能断定是输出配额或模型能力。
2. **解析成功，字段就对了吗？** 不一定。假设报表要 `count` 和 `summary`，检查数量是非负整数、摘要非空。缺少数量就报错，不用 `0` 补：`0` 表示确实没有条目，缺字段表示不知道。
3. **验证过的数据进页面了吗？** 用固定模板渲染，再检查生成结果里有没有预期的值。如果带图表，再单独看浏览器控制台和资源是否加载。不要把「有标题」当成验收标准。

## 跑一遍七个小样本

下面只验证数据入口到 HTML 文本的这段链路。用 Node.js 运行即可，不装包、不联网。测试覆盖正常值、合法的零、缺字段、类型错、半截 JSON、文本转义、空白摘要；实际用合成输入运行了这七个用例。

```js
function escapeText(s) {
  return s.replace(/[&<>]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[c]));
}

function render(raw) {
  const data = JSON.parse(raw);
  if (!Number.isSafeInteger(data?.count) || data.count < 0) {
    throw new Error("count 必须是非负整数");
  }
  if (typeof data.summary !== "string" || !data.summary.trim()) {
    throw new Error("缺少非空的 summary");
  }
  return '<!doctype html><html lang="zh-CN"><meta charset="utf-8">' +
    '<title>样例日报</title><h1>样例日报</h1>' +
    '<p>条目数：' + data.count + '</p><p>' + escapeText(data.summary) + '</p></html>';
}

// 全部是合成输入，不调用模型。
const tests = [
  ['{"count":2,"summary":"收到两条反馈"}', '条目数：2'],
  ['{"count":0,"summary":"没有新反馈"}', '条目数：0'],
  ['{"summary":"没有数量字段"}', null],
  ['{"count":"2","summary":"类型不对"}', null],
  ['{"count":2,"summary":', null],
  ['{"count":1,"summary":"<待复核>"}', '&lt;待复核&gt;'],
  ['{"count":1,"summary":" "}', null],
];
let passed = 0;
for (const [raw, marker] of tests) {
  let page;
  try { page = render(raw); } catch { /* 实际应用应记录失败阶段 */ }
  if (marker === null ? page !== undefined : !page?.includes(marker)) {
    throw new Error('用例未通过：' + raw);
  }
  passed++;
}
console.log('通过：' + passed + ' / ' + tests.length);
```

这里的转义只用于 **HTML 正文的文本位置**，不是给脚本、URL 或任意属性用的。测试也不证明页面已在浏览器里显示，更不证明某个模型会稳定输出 JSON。

接到真实工作流时，**能由程序数出来的数，就别让模型再数一遍**；模型负责概括，字符串和字段照样验证。用 Dify 的话，可以从 [LLM 节点的结构化输出](https://docs.dify.ai/en/cloud/use-dify/nodes/llm#structured-outputs) 开始：官方文档说明，没有原生支持时会改用提示词约束，输出仍可能不合规格。即使格式合格，也不代表内容真实。先让坏数据在生成页面前报错，比对着一张很漂亮的空报表猜模型规格更省事。
