const assert=require('node:assert/strict');
const host='https://dunbaobao.com';
const root='/open/learn/';
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=item=>'<a href="'+root+item.id+'">'+esc(item.title)+'</a>';
function page(path,title,description,content){
  const url=host+path;
  return `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · 墩宝宝学习屋</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="article">
<link rel="stylesheet" href="/open/style.css">
</head><body><header><a href="/"><strong>✳ 墩宝宝学习屋</strong></a><a href="${root}">知识目录</a></header>
<main class="reading">${content}</main></body></html>`;
}
module.exports=function build(catalog){
  const {lessons,tools}=require('node:vm').runInNewContext(catalog+'\n;({lessons,tools})',{}, {timeout:3000});
  const pages={};
  const subjects=[...new Set(lessons.map(q=>q.subject))];
  const list=subjects.map(subject=>'<h2>'+esc(subject)+'</h2>'+lessons.filter(q=>q.subject===subject).map(link).join('')).join('');
  pages[root]=page(root,'初中知识点与科学趣题目录','按学科查找初中练习、互动实验和生活科学问题。',`<h1>初中知识点与科学趣题</h1><p>共 ${lessons.length} 个主题。先试着回答，再展开解析，或直接动手做实验。</p><article class="directory">${list}</article>`);
  for(const item of lessons){
    const {id,subject,title,question,choices,right,answer,hint,path,exercise,extra,solution}=item;
    assert(/^[a-z0-9-]+$/.test(id)&&!pages[root+id]&&choices[right]&&answer);
    const tool=path&&(path.includes('/')?'https://learn.dunbaobao.com/#labs/'+path:tools.find(t=>t.title===path).url);
    if(tool)assert(/^https:\/\/(learn\.)?dunbaobao\.com\//.test(tool));
    const others=lessons.filter(q=>q.subject===subject&&q.id!==id);
    const start=lessons.filter(q=>q.subject===subject).indexOf(item);
    const related=others.slice(start).concat(others.slice(0,start)).slice(0,3);
    const heading=title===question?title:title+' · '+question;
    pages[root+id]=page(root+id,heading,subject+' · '+question+' '+hint,`
      <small>${esc(subject)}</small><h1>${esc(title)}</h1><article>
      ${title===question?'':'<p>'+esc(question)+'</p>'}
      <ol type="A">${choices.map(c=>'<li>'+esc(c)+'</li>').join('')}</ol>
      <a class="go" href="${esc(exercise)}">${tool?'进入地图答题':'动手验证'} →</a>
      ${tool?'<a href="'+esc(tool)+'">打开配套工具 ↗</a>':''}
      <details><summary>给我一点提示</summary><p>${esc(hint)}</p></details>
      <details><summary>查看答案和原因</summary><p><b>${esc(choices[right])}</b></p><p>${esc(answer)}</p></details>
      ${extra?'<h2>换个条件试试</h2><p>'+esc(extra)+'</p><details><summary>核对计算过程</summary><p>'+esc(solution)+'</p></details>':''}
      </article><div class="directory"><h2>继续探索</h2>${related.map(link).join('')}</div>`);
  }
  pages['/open/sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
    ['/',...Object.keys(pages)].map(path=>'<url><loc>'+host+path+'</loc></url>').join('\n')+'</urlset>';
  return pages;
};
