// Run with Node and Playwright on NODE_PATH.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:844}})
   await page.goto(pathToFileURL(resolve(__dirname,'../index.html')).href)
   const goal=await page.innerText('#goal')
   assert.ok(goal)
   for(const selector of ['#hint','[data-pin="1"]','[data-pin="3"]','#power']){
    await page.click(selector)
    assert.equal(await page.innerText('#goal'),goal)
    assert.ok(await page.isVisible('#goal')&&await page.isVisible('#clue'))
    assert.ok(!await page.isVisible('dialog'))
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   assert.ok(await page.isVisible('#next'))
   await page.click('#next')
   assert.ok(await page.isHidden('#clue'))
   assert.notEqual(await page.innerText('#goal'),goal)
  }
 }finally{await browser.close()}
})()
