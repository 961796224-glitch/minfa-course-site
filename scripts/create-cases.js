import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AlignmentType,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImportedXmlComponent,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  TextRun,
  convertInchesToTwip,
} from "docx";

const outputPath = process.argv[2];
if (!outputPath) throw new Error("Usage: node create-cases.js /absolute/path/output.docx");

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(scriptDir, "cases.json"), "utf8"));
const chapters = data.chapters;

const palette = {
  dark: "1C2437",
  primary: "16233F",
  accent: "8A6D1F",
  light: "9A8F6F",
  fill: "FBF7EA",
  border: "E8E2D2",
};

const font = {
  ascii: "Times New Roman",
  hAnsi: "Times New Roman",
  cs: "Times New Roman",
  eastAsia: "SimSun",
};

const run = (text, options = {}) => new TextRun({ text, font, size: 24, ...options });
const para = (children, options = {}) =>
  new Paragraph({
    spacing: { after: 160, line: 300 },
    ...options,
    children: Array.isArray(children) ? children : [children],
  });
const body = (text, options = {}) =>
  para(run(text), { indent: { firstLine: convertInchesToTwip(0.33) }, ...options });
// 带加粗标签的字段段
const field = (label, text, options = {}) =>
  para([run(label, { bold: true, color: palette.accent }), run(text)], options);
// 法条底纹段
const lawBox = (text) =>
  para(run(text, { size: 22, color: "6B5B2E" }), {
    shading: { type: ShadingType.CLEAR, fill: palette.fill },
    border: { left: { style: "single", size: 12, color: palette.accent, space: 6 } },
    spacing: { after: 200, line: 280 },
    indent: { left: 200 },
  });

const h1 = (text) =>
  para(run(text, { bold: true, size: 32, color: palette.primary }), {
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 200 },
  });
const h2 = (text) =>
  para(run(text, { bold: true, size: 26, color: palette.dark }), {
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
  });
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

const xmlEscape = (v) =>
  String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const toc = (entries) => {
  const cached = entries
    .map(({ title, level, page }) => {
      const indent = Math.max(0, level - 1) * 360;
      return `<w:p><w:pPr><w:pStyle w:val="TOC${level}"/><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9000"/></w:tabs><w:ind w:left="${indent}"/></w:pPr><w:r><w:t>${xmlEscape(title)}</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>${page}</w:t></w:r></w:p>`;
    })
    .join("");
  return ImportedXmlComponent.fromXmlString(`<w:sdt xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
    <w:sdtPr><w:alias w:val="目录"/></w:sdtPr>
    <w:sdtContent>
      <w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/>
        <w:instrText xml:space="preserve"> TOC \\o &quot;1-2&quot; \\h \\z \\u </w:instrText>
        <w:fldChar w:fldCharType="separate"/></w:r></w:p>
      ${cached}
      <w:p><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>
    </w:sdtContent>
  </w:sdt>`).root[0];
};

// 目录条目与估算页码
const tocEntries = [];
let estPage = 3;
for (const ch of chapters) {
  tocEntries.push({ title: ch.title, level: 1, page: estPage });
  for (const c of ch.cases) {
    tocEntries.push({ title: `案例 ${c.num} ${c.title}`, level: 2, page: estPage });
    estPage += 2;
  }
  estPage += 1;
}

const children = [];

// ===== 封面 =====
children.push(
  para(run("民法总论课程案例汇编", { bold: true, size: 52, color: palette.primary }), {
    alignment: AlignmentType.CENTER,
    spacing: { before: 3600, after: 240 },
  }),
  para(run("—— 对应马工程《民法学》（第二版）第一编·总则 ——", { size: 28, color: palette.accent }), {
    alignment: AlignmentType.CENTER,
  }),
  para(run("", {}), { spacing: { after: 200 } }),
  para(run("依据教材：马克思主义理论研究和建设工程重点教材《民法学》（第二版），高等教育出版社2022年版", { size: 22, color: palette.light }), { alignment: AlignmentType.CENTER }),
  para(run("适用课程：民法学1（民法总论）／《民事法律诊所项目式课程群》", { size: 22, color: palette.light }), { alignment: AlignmentType.CENTER }),
  para(run("案例总数：68 个（最高人民法院指导性案例、公报案例、真实裁判与经典教学案例）", { size: 22, color: palette.light }), { alignment: AlignmentType.CENTER }),
  pageBreak(),
);

// ===== 编制说明 =====
children.push(
  h1("编制说明"),
  body("本汇编依据马工程重点教材《民法学》（第二版）第一编“总则”的章节与知识点排布编制，服务于《民事法律诊所项目式课程群》之“民法学1”的课堂教学、研讨式教学与项目式教学。"),
  body("案例来源分三类：真实司法案例（最高人民法院指导性案例、公报案例、人民法院案例库入库案例及权威公开报道的裁判，能核实出处者均标注来源）；世界民法教学经典案例（洞穴奇案、保温箱案、耶林菜单案等，标注“经典”）；课堂教学设计的模拟/改编案例（标注“教学改编”，不冒认真实判决）。案件事实按教学需要脱敏、精简与规范化改写。"),
  body("每案栏目：案例名称／案例类型与难度／案例来源／对应知识点／关键词／摘要／案例事实／争议焦点·思考题／解析要点／案例使用说明／参考法条。案例编号与《民法总则交互式知识图谱》中的节点挂载一一对应，可配合使用。"),
  body("目录页码为排版估算值；在 Word 中右键目录并选择“更新域”即可刷新为准确页码。", { spacing: { after: 320 } }),
  pageBreak(),
);

// ===== 目录 =====
children.push(
  para(run("目录", { bold: true, size: 32, color: palette.primary }), {
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 240, after: 160 },
  }),
  toc(tocEntries),
  pageBreak(),
);

// ===== 正文 =====
chapters.forEach((ch, ci) => {
  if (ci > 0) children.push(pageBreak());
  children.push(h1(ch.title));
  ch.cases.forEach((c, i) => {
    if (i > 0) children.push(pageBreak());
    children.push(
      h2(`案例 ${c.num}　${c.title}`),
      para(
        [
          run(`〔${c.type || "案例"}〕`, { bold: true, color: palette.accent }),
          c.difficulty ? run(`　难度 ${c.difficulty}`, { color: "C08A2E" }) : run(""),
        ],
        { spacing: { after: 120 } },
      ),
    );
    if (c.source) children.push(field("案例来源：", c.source, { spacing: { after: 80, line: 280 } }));
    if (c.point) children.push(field("对应知识点：", c.point, { spacing: { after: 80, line: 280 } }));
    if (c.keywords) children.push(field("关键词：", c.keywords, { spacing: { after: 80, line: 280 } }));
    if (c.usage) children.push(field("适用课程与教学环节：", c.usage, { spacing: { after: 160, line: 280 } }));
    if (c.abstract) children.push(field("摘要：", c.abstract));
    if (c.facts) children.push(field("案例事实：", c.facts));
    if (c.focus) children.push(field("争议焦点·思考题：", c.focus));
    if (c.analysis) children.push(field("解析（要点）：", c.analysis));
    if (c.note) children.push(field("案例使用说明：", c.note));
    if (c.laws) children.push(lawBox(`参考法条：${c.laws}`));
  });
});

const doc = new Document({
  features: { updateFields: true },
  sections: [
    {
      properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
      headers: {
        default: new Header({
          children: [
            para(run("民法总论课程案例汇编", { bold: true, color: palette.primary, size: 20 }), {
              alignment: AlignmentType.CENTER,
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            para(new TextRun({ children: [PageNumber.CURRENT] }), { alignment: AlignmentType.CENTER }),
          ],
        }),
      },
      children,
    },
  ],
});

fs.writeFileSync(outputPath, await Packer.toBuffer(doc));
