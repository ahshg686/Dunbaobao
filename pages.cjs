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
<link rel="stylesheet" href="/open/style.css">
</head><body><header><a href="/"><strong>✳ 墩宝宝学习屋</strong></a><a href="${root}">知识目录</a></header>
<main class="reading">${content}</main></body></html>`;
}
module.exports=function build(catalog){
  const {lessons,tools,verseBank,grammarSets,courseBooks,studyLabels}=require('node:vm').runInNewContext(catalog+'\n;({lessons,tools,verseBank,grammarSets,courseBooks,studyLabels})',{}, {timeout:3000});
  const pages={};
  const classics=verseBank.map(([title,author,path,poem,hint],i)=>{
    const line=poem.split(/[，。？！]/),target=line[1];
    const verse=poem.match(/[^。？]+[。？]/g).map(s=>'<p>'+esc(s)+'</p>').join('');
    const id='poem-'+i;
    pages[root+id]=page(root+id,title+' · '+author,hint,
      '<small>古诗背诵 · '+esc(author)+'</small><h1>'+esc(title)+'</h1><article>'+verse+
      '<h2>背诵线索</h2><p>'+esc(hint)+'</p><h2>接下一句</h2><p>'+esc(line[0])+'，________。</p>'+
      '<details><summary>查看答案和原因</summary><p>'+esc(target)+'。把前后两句连起来读，注意第一个字「'+esc(target[0])+'」和末字「'+esc(target.at(-1))+'」。</p></details>'+
      '<a class="go" href="/open/practice.html#verse-'+i+'">开始全诗默写 →</a><a href="https://zh.wikisource.org/wiki/'+encodeURIComponent(path)+'">核对古籍原文 ↗</a></article>');
    return {id,title:title+' · '+author};
  });
  const grammar=grammarSets.map(([title,rule,...items],i)=>{
    const id='grammar-'+i;
    const questions=items.map(([q,right,a,b],j)=>{
      const options=[a,right,b];options.push(...options.splice(0,j));
      return '<h2>练习 '+(j+1)+'</h2><p lang="en">'+esc(q)+'</p><ol type="A">'+options.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'+
        '<details><summary>查看答案和原因</summary><p lang="en">'+esc(q.replace('___',right))+'</p><p>'+esc(rule)+'</p></details>';
    }).join('');
    pages[root+id]=page(root+id,title+' · 英语语法',rule,'<small>初中英语 · 语法专项</small><h1>'+esc(title)+'</h1><article><p>'+esc(rule)+'</p>'+questions+
      '<a class="go" href="/open/practice.html#grammar-'+i+'">进入语法练习 →</a></article>');
    return {id,title};
  });
  const books=courseBooks.map(([v,c,e,f,...rest],i)=>{
    const id='course-'+i,title=studyLabels[i]+'同步选练 · '+v[0]+'与'+e[0];
    const quiz=(q,a,why)=>'<p>'+esc(q)+'</p><details><summary>查看答案和原因</summary><p>'+esc(a)+'。'+esc(why)+'</p></details>';
    const section=(name,body)=>'<article><h2>'+esc(name)+'</h2>'+body+'</article>';
    pages[root+id]=page(root+id,title,c[1],'<h1>'+esc(title)+'</h1><p>分册建议顺序，原创练习。请以学校所用教材为准。</p>'+
      '<a class="go" href="/open/practice.html#course-'+i+'">开始交互练习 →</a>'+
      section('文言文 · '+v[0],'<p>'+esc(v[2])+'</p>'+quiz('怎样理解“'+v[3]+'”？',v[4],v[7])+'<a href="https://zh.wikisource.org/wiki/'+encodeURIComponent(v[1])+'">查看原文 ↗</a>')+
      section('现代文 · '+c[0],'<p>'+esc(c[1])+'</p>'+quiz(c[2],c[3],c[6]))+
      section('英语阅读 · '+e[0],'<p>'+esc(e[1])+'</p>'+quiz(e[2],e[3],e[6])+quiz(e[7],e[8],e[11]))+
      section('完形 · '+f[0],quiz(f[1],f[2]+' / '+f[5],f[8]))+
      rest.map(([name,q,a,,,why])=>section(name,quiz(q,a,why))).join(''));
    return {id,title};
  });
  const newSections='<h2>分册选练</h2>'+books.map(link).join('')+'<h2>古诗默写</h2>'+classics.map(link).join('')+'<h2>英语语法</h2>'+grammar.map(link).join('');
  const subjects=[...new Set(lessons.map(q=>q.subject))];
  const list=subjects.map(subject=>'<h2>'+esc(subject)+'</h2>'+lessons.filter(q=>q.subject===subject).map(link).join('')).join('');
  pages[root]=page(root,'初中知识点与科学趣题目录','按学科查找初中练习、互动实验和生活科学问题。',`<h1>初中知识点与科学趣题</h1><p>共 ${lessons.length+books.length+classics.length+grammar.length} 个主题。先试着回答，再展开解析，或直接动手做实验。</p><article class="directory">${newSections}${list}</article>`);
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
