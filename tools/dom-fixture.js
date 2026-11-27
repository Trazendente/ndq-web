/* Minimal DOM adapter for state tests only. Not a browser or a layout engine. */
var window = this;
var windowEvents = {};
var media = {matches:false, addEventListener:function(name,fn){this.changed=fn;}};
window.matchMedia = function(){return media;};
window.innerWidth = 390;
window.addEventListener = function(name,fn){(windowEvents[name] ||= []).push(fn);};
window.requestAnimationFrame = function(fn){fn();return 1;};
window.cancelAnimationFrame = function(){};
window.ResizeObserver = class {observe(){} unobserve(){} disconnect(){}};
window.getComputedStyle = function(el){return {paddingTop:'28px',paddingBottom:'28px',borderTopWidth:'1px',borderBottomWidth:'1px',maxHeight:el.classList.contains('puzzle-back')?'600px':'none'};};
var location = {pathname:FIXTURE_PATH,hash:FIXTURE_HASH};
var history = {replaceState:function(a,b,hash){location.hash=hash;}};
window.URL = class {
 constructor(url){this.pathname=url.replace(/^file:\/\//,'').split('#')[0];}
};
function matchesSimple(el,selector){
 let tag=selector.match(/^[a-zA-Z][\w-]*/);
 if(tag&&el.tagName!==tag[0].toUpperCase())return false;
 for(let m of selector.matchAll(/\.([\w-]+)/g))if(!el.classList.contains(m[1]))return false;
 for(let m of selector.matchAll(/\[([\w-]+)(?:=["']?([^\]"']+)["']?)?\]/g)){
  if(!el.hasAttribute(m[1]))return false;
  if(m[2]!==undefined&&el.getAttribute(m[1])!==m[2])return false;
 }
 return true;
}
function matches(el,selector){
 return selector.split(',').some(part=>{
  let chain=part.trim().split(/\s+/);let current=el;
  if(!matchesSimple(current,chain.pop()))return false;
  while(chain.length){let expected=chain.pop();current=current.parentElement;while(current&&!matchesSimple(current,expected))current=current.parentElement;if(!current)return false;}
  return true;
 });
}
class Element {
 constructor(tag,attrs={},children=[],text=''){
  this.tagName=tag.toUpperCase();this.attrs={...attrs};this.children=[];this.parentElement=null;this.events={};this.dataset={};this._text=text;this.hidden=false;this.inert=false;this.tabIndex=0;
  for(let [key,value] of Object.entries(attrs))if(key.startsWith('data-'))this.dataset[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=value;
  this.style={setProperty:function(k,v){this[k]=v;}};
  children.forEach(child=>this.appendChild(child));
 }
 get id(){return this.attrs.id||'';} set id(v){this.attrs.id=v;}
 get className(){return this.attrs.class||'';} set className(v){this.attrs.class=v;}
 get classList(){let el=this;return {contains:c=>el.className.split(/\s+/).includes(c),add:function(c){if(!this.contains(c))el.className=(el.className+' '+c).trim();},remove:function(c){el.className=el.className.split(/\s+/).filter(x=>x!==c).join(' ');},toggle:function(c,force){let yes=force===undefined?!this.contains(c):force;yes?this.add(c):this.remove(c);return yes;}};}
 get isConnected(){return true;}
 get scrollHeight(){return this.classList.contains('puzzle-back')?850:430;}
 get href(){let href=this.getAttribute('href')||'';return href.startsWith('https:')?href:'file:///preview/'+href;}
 get hash(){return this.href.includes('#')?'#'+this.href.split('#')[1]:'';}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 set textContent(value){this._text=value;this.children=[];}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return Object.prototype.hasOwnProperty.call(this.attrs,k)?this.attrs[k]:null;}
 hasAttribute(k){return Object.prototype.hasOwnProperty.call(this.attrs,k);}
 removeAttribute(k){delete this.attrs[k];}
 appendChild(child){this.children.push(child);child.parentElement=this;return child;}
 before(sibling){let p=this.parentElement;p.children.splice(p.children.indexOf(this),0,sibling);sibling.parentElement=p;}
 closest(selector){let e=this;while(e){if(matches(e,selector))return e;e=e.parentElement;}return null;}
 querySelectorAll(selector){let result=[];for(let child of this.children){if(matches(child,selector))result.push(child);result.push(...child.querySelectorAll(selector));}return result;}
 querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
 addEventListener(name,fn){(this.events[name] ||= []).push(fn);}
 focus(){document.activeElement=this;}
 scrollIntoView(){this.scrolled=true;}
 getBoundingClientRect(){return {width:270};}
 cloneNode(deep){return new Element(this.tagName,this.attrs,deep?this.children.map(c=>c.cloneNode(true)):[],this._text);}
 click(){let event={target:this,preventDefault:function(){this.prevented=true;}};for(let e=this;e;e=e.parentElement)(e.events.click||[]).forEach(fn=>fn(event));(document.events.click||[]).forEach(fn=>fn(event));}
}
function fromData(data){return new Element(data.tag,data.attrs,data.children.map(fromData),data.text);}
var document={body:fromData(FIXTURE_BODY),events:{},activeElement:null,readyState:'complete',createElement:function(tag){return new Element(tag);},querySelectorAll:function(s){return this.body.querySelectorAll(s);},querySelector:function(s){return this.body.querySelector(s);},addEventListener:function(n,fn){(this.events[n] ||= []).push(fn);}};
function key(target,value){const event={target:target,key:value,preventDefault:function(){}};(document.events.keydown||[]).forEach(fn=>fn(event));}
function assert(value,message){if(!value)throw new Error(message);}
function one(selector){const node=document.querySelector(selector);assert(node,'Missing '+selector);return node;}
