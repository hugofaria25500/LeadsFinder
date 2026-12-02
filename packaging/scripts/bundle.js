// Builds everything the portable package needs into packaging/build/:
//   1. the Spring Boot jar        -> build/backend.jar
//   2. the React UI               -> ../frontend/dist
//   3. a small Java runtime (JRE) -> build/jre   (made with jlink from the installed JDK)
// Run with: npm run bundle   (needs a JDK 25 and Node on this machine)
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..', '..')
const build = path.join(__dirname, '..', 'build')
const isWin = process.platform === 'win32'
const javaHome = process.env.JAVA_HOME
const jdkTool = (name) => (javaHome ? path.join(javaHome, 'bin', name) : name)

// Runs a command and shows its output; stops the script if it fails.
// On Windows, .cmd files (mvnw.cmd, npm.cmd) need a shell, and paths with spaces
// (like "C:\Program Files\...") must be quoted so the shell does not split them.
const quote = (s) => (isWin && /\s/.test(s) ? `"${s}"` : s)
const run = (cmd, args, cwd) => execFileSync(quote(cmd), args.map(quote), { cwd, stdio: 'inherit', shell: isWin })

fs.rmSync(build, { recursive: true, force: true })
fs.mkdirSync(build, { recursive: true })

console.log('1/3 Building backend jar...')
run(path.join(root, 'backend', isWin ? 'mvnw.cmd' : 'mvnw'), ['-B', '-q', 'package', '-DskipTests'], path.join(root, 'backend'))
const target = path.join(root, 'backend', 'target')
const jar = fs.readdirSync(target).find((f) => f.endsWith('.jar') && !f.endsWith('.original'))
if (!jar) throw new Error('Backend jar not found')
fs.copyFileSync(path.join(target, jar), path.join(build, 'backend.jar'))

console.log('2/3 Building frontend...')
run('npm', ['run', 'build'], path.join(root, 'frontend'))

console.log('3/3 Creating the bundled Java runtime with jlink...')
// Only the Java modules the backend needs, which keeps the runtime small (~60 MB instead of a full JDK).
const modules = [
  'java.base', 'java.compiler', 'java.desktop', 'java.instrument', 'java.management', 'java.naming',
  'java.net.http', 'java.prefs', 'java.scripting', 'java.security.jgss', 'java.security.sasl', 'java.sql',
  'java.transaction.xa', 'java.xml', 'jdk.unsupported', 'jdk.crypto.ec', 'jdk.management',
].join(',')
run(jdkTool('jlink'), ['--add-modules', modules, '--strip-debug', '--no-header-files', '--no-man-pages', '--output', path.join(build, 'jre')])

console.log('Done. Now run: npm run portable')
