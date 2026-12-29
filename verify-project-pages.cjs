const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));
const source = fs.readFileSync(path.join(root, 'script.js'), 'utf8').replace(/init\(\);\s*$/, '');
const context = vm.createContext({ input: data });
vm.runInContext(source, context);
vm.runInContext('CONTENT=input', context);
let figures = 0, sections = 0, videos = 0;
for (const [id, project] of Object.entries(data.projects)) {
  for (const field of ['status', 'ownership', 'group']) {
    assert(project.facts?.[field], `${id}: missing ${field}`);
  }
  assert(project.requirements.length >= 3, `${id}: missing requirements`);
  const assigned = [...project.overviewImages, ...project.deepDive.flatMap(section => section.images)];
  assert.equal(assigned.length, project.images.length, `${id}: image coverage`);
  assert.equal(new Set(assigned).size, project.images.length, `${id}: duplicate image placement`);
  for (const image of project.images) {
    assert(image.caption, `${id}: missing caption`);
    assert(fs.existsSync(path.join(root, image.src)), `${id}: missing ${image.src}`);
    if (image.thumbnail) {
      assert(fs.existsSync(path.join(root, image.thumbnail)), `${id}: missing thumbnail`);
      assert(image.width >= image.thumbnailWidth && image.height > 0, `${id}: image dimensions`);
      assert(image.credit && image.creditUrl, `${id}: missing shared-image credit`);
    }
  }
  const videoIndices = project.deepDive.flatMap(section => section.videos || []);
  assert.equal(videoIndices.length, (project.videos || []).length, `${id}: video coverage`);
  assert.equal(new Set(videoIndices).size, videoIndices.length, `${id}: repeated video`);
  for (const video of project.videos || []) {
    assert(fs.existsSync(path.join(root, video.src)), `${id}: missing video`);
    assert(fs.existsSync(path.join(root, video.poster)), `${id}: missing video poster`);
    assert(video.caption && video.credit && video.width && video.height, `${id}: video metadata`);
    const bytes = fs.readFileSync(path.join(root, video.src));
    assert.equal(bytes.toString('ascii', 4, 8), 'ftyp', `${id}: invalid MP4 header`);
    assert(bytes.includes(Buffer.from('moov')), `${id}: missing MP4 metadata`);
  }
  for (const attachment of project.attachments) {
    if (!/^https?:/.test(attachment[1])) assert(fs.existsSync(path.join(root, attachment[1])), `${id}: broken document`);
  }
  for (const section of project.deepDive) {
    assert(section.content.length > 65, `${id}: undeveloped section`);
    assert(!/^Add the /i.test(section.content), `${id}: placeholder content`);
  }
  context.projectId = id;
  const html = vm.runInContext('renderStandaloneProject(projectId)', context);
  assert(html.includes('Project at a glance'));
  assert(html.indexOf('project-summary-card') < html.indexOf('project-requirements'));
  assert(html.indexOf('project-requirements') < html.indexOf('project-overview'));
  assert.equal((html.match(/class="project-figure"/g) || []).length, project.images.length);
  assert.equal((html.match(/<video controls playsinline preload="none"/g) || []).length, (project.videos || []).length);
  assert(!/<video[^>]*\bautoplay\b/.test(html), `${id}: unexpected autoplay`);
  assert(!/class="[^"]*(carousel|gallery)/.test(html), `${id}: remaining carousel`);
  for (const match of html.matchAll(/href="#([^"]+)"/g)) assert(html.includes(`id="${match[1]}"`), `${id}: broken anchor`);
  for (const match of html.matchAll(/href="(project-[^"]+\.html)"/g)) assert(fs.existsSync(path.join(root, match[1])));
  const file = fs.readFileSync(path.join(root, `project-${id}.html`), 'utf8');
  assert(file.includes(`data-project="${id}"`));
  assert(file.indexOf('src="theme.js') < file.indexOf('rel="stylesheet"'));
  figures += project.images.length;
  sections += project.deepDive.length;
  videos += (project.videos || []).length;
}
const home = vm.runInContext('renderHome()', context);
assert(!/carousel/.test(home));
assert.equal((home.match(/class="information-grid"/g) || []).length, 3);
console.log(`Verified ${Object.keys(data.projects).length} project briefs, ${figures} inline figures, ${videos} videos, ${sections} narrative sections, and 3 static homepage grids.`);
