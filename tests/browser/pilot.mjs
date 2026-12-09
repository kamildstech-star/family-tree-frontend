import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as pause } from 'node:timers/promises'
import { chromium } from 'playwright'

const frontend = resolve(import.meta.dirname, '../..')
const backend = resolve(frontend, process.env.FT_BACKEND_DIR || '../family-tree-backend')
const hotFile = join(backend, 'public', 'hot')
const origin = 'http://127.0.0.1:8000'
const viteOrigin = 'http://127.0.0.1:5173'
const php = process.env.FT_E2E_PHP || 'php'
assert.ok(existsSync(join(backend, 'vendor', 'autoload.php')), 'Install Composer dependencies in the companion backend first.')
assert.ok(!existsSync(hotFile), 'Stop Vite and clear any stale backend public/hot marker before running browser tests.')
for (const port of [8000, 5173]) {
  await new Promise((ok, fail) => {
    const probe = createServer().on('error', () => fail(new Error('Stop the dev server on port ' + port + ' before running browser tests.')))
    probe.listen(port, '127.0.0.1', () => probe.close(ok))
  })
}

const temporary = mkdtempSync(join(tmpdir(), 'family-tree-e2e-'))
const database = join(temporary, 'family_tree_test.sqlite')
writeFileSync(database, '')
for (const sub of ['framework/cache/data','framework/sessions','framework/views','logs','app/private']) {
  mkdirSync(join(temporary, sub), { recursive:true })
}
const env = {
  ...process.env,
  APP_ENV:'testing', APP_DEBUG:'false', APP_URL:origin,
  APP_KEY:'base64:' + randomBytes(32).toString('base64'),
  APP_CONFIG_CACHE:join(temporary,'config.php'), APP_ROUTES_CACHE:join(temporary,'routes.php'),
  APP_EVENTS_CACHE:join(temporary,'events.php'), APP_PACKAGES_CACHE:join(temporary,'packages.php'),
  APP_SERVICES_CACHE:join(temporary,'services.php'), LARAVEL_STORAGE_PATH:temporary,
  VIEW_COMPILED_PATH:join(temporary,'framework/views'),
  DB_CONNECTION:'sqlite', DB_URL:'', DB_DATABASE:database, SESSION_DRIVER:'database',
  SESSION_SECURE_COOKIE:'false', SESSION_DOMAIN:'null', CACHE_STORE:'array',
  MAIL_MAILER:'array', QUEUE_CONNECTION:'sync', FAMILY_MEDIA_DISK:'local',
  FT_BACKEND_DIR:backend, FT_E2E_TMP:temporary,
  FT_E2E_EMAIL:'browser-review@example.test', FT_E2E_PASSWORD:randomBytes(24).toString('hex'),
}
const running = []
function start(which, args, cwd) {
  const child = spawn(which, args, { cwd, env, stdio:['ignore','pipe','pipe'], windowsHide:true })
  const log = { tail:'', failure:null }
  const read = data => { log.tail = (log.tail + data).slice(-2500) }
  child.stdout.on('data', read); child.stderr.on('data', read)
  child.on('error', e => { log.failure = e.message })
  running.push({ child, log })
}
async function ready() {
  for (let i=0; i<100; i++) {
    const failed = running.find(({ child,log }) => log.failure || child.exitCode !== null)
    if (failed) throw new Error('Development server did not start: ' + (failed.log.failure || failed.log.tail))
    try {
      if (existsSync(hotFile) && (await fetch(origin + '/login', { signal:AbortSignal.timeout(1000) })).status === 200) return
    } catch {}
    await pause(250)
  }
  throw new Error('Laravel/Vite did not become ready.')
}

let browser
try {
  execFileSync(php, ['artisan','migrate','--force','--no-ansi'], { cwd:backend, env })
  const {root,child} = JSON.parse(execFileSync(php, [join(import.meta.dirname,'fixture.php'),backend], { cwd:backend, env, encoding:'utf8' }))
  start(php, ['-S','127.0.0.1:8000',join(backend,'vendor','laravel','framework','src','Illuminate','Foundation','resources','server.php')], join(backend,'public'))
  start(process.execPath, [join(frontend,'node_modules','vite','bin','vite.js'),'--host','127.0.0.1'], frontend)
  await ready()
  const executablePath = process.env.FT_E2E_CHROMIUM
  browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox','--disable-dev-shm-usage','--single-process'] } : {})
  const context = await browser.newContext({ viewport:{width:768,height:900} })
  const page = await context.newPage()
  page.setDefaultTimeout(9000)
  await page.goto(origin + '/login')
  await page.getByRole('heading',{name:'Sign in',exact:true}).waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 768, 'Login should not overflow a tablet.')
  await page.getByLabel('Email address',{exact:true}).fill(env.FT_E2E_EMAIL)
  await page.getByLabel('Password',{exact:true}).fill(env.FT_E2E_PASSWORD)
  await page.getByRole('button',{name:'Sign in',exact:true}).click()
  await page.waitForURL('**/directory')

  await page.setViewportSize({width:390,height:850})
  await page.goto(origin + '/members')
  const mobileProfile = page.getByRole('link',{name:/^View profile for /i}).first()
  await mobileProfile.waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),390,'Members should not overflow on a phone.')
  assert.ok(await mobileProfile.evaluate(el => el.getBoundingClientRect().right <= innerWidth), 'The profile action should fit in the phone viewport.')
  await page.goto(origin + '/members/' + root)
  await page.getByText('40 shown of 41 total.',{exact:true}).waitFor()
  await page.getByRole('link',{name:'Next children page',exact:true}).click()
  await page.waitForURL(url => url.searchParams.get('children_page') === '2')
  await page.getByRole('link',{name:'Review Child 41'}).waitFor()
  await page.getByRole('link',{name:'Previous children page',exact:true}).click()
  await page.getByRole('link',{name:'Review Child A'}).waitFor()

  await page.setViewportSize({width:1440,height:900})
  await page.goto(origin + '/tree/' + root + '?view=list&scope=descendants&depth=2&include_partners=0')
  const pane = page.getByRole('complementary',{name:'Selected Person Details'})
  await page.locator('.table-name').filter({hasText:'Review Child A'}).click()
  await pane.getByRole('heading',{name:'Review Child A',exact:true}).waitFor()
  await page.getByLabel('Scope',{exact:true}).selectOption('ancestors')
  await pane.getByRole('heading',{name:'Review Root',exact:true}).waitFor()
  await pane.getByRole('button',{name:/Review Elder/}).waitFor()

  const staleTab = await context.newPage()
  for (const tab of [page,staleTab]) {
    await tab.goto(origin + '/members/' + child)
    await tab.getByRole('button',{name:'Edit link to Review Root',exact:true}).click()
    await tab.getByLabel('Source Note',{exact:true}).waitFor()
  }
  await page.getByLabel('Source Note',{exact:true}).fill('Correction from the first tab')
  await page.getByRole('button',{name:'Save Link',exact:true}).click()
  await page.getByText('Parent link updated.',{exact:true}).waitFor()
  await staleTab.getByRole('dialog').locator('select').nth(1).selectOption('adoptive')
  await staleTab.getByRole('button',{name:'Save Link',exact:true}).click()
  await staleTab.getByText('Your draft is still here.',{exact:false}).waitFor()
  const details = await (await context.request.get(origin + '/members/' + child + '/details')).json()
  assert.equal(details.parents[0].sourceNote,'Correction from the first tab')
  assert.equal(details.parents[0].lineageKind,'unspecified')
  console.log('Browser regressions passed: tablet/phone layouts, profile pagination, branch selection and stale relationship edits.')
} finally {
  await browser?.close()
  for (const {child} of running.reverse()) {
    if (child.exitCode === null && child.signalCode === null && child.pid) {
      const stopped = new Promise(ok => child.once('exit',ok))
      child.kill()
      await Promise.race([stopped,pause(2500)])
    }
  }
  if (running.length && existsSync(hotFile) && readFileSync(hotFile,'utf8').trim() === viteOrigin) rmSync(hotFile)
  rmSync(temporary,{recursive:true,force:true,maxRetries:3})
}
