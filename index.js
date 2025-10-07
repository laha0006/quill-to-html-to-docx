/* eslint-disable no-console */
const fs = require("fs");
const css = require("css");
const cheerio = require("cheerio");
// FIXME: Incase you have the npm package
const HTMLtoDOCX = require("html-to-docx");
//const HTMLtoDOCX = require("../dist/html-to-docx.umd");

const filePath = "./example.docx";
const quillHtml =
    '<p>test                                                                                                                                                 test</p><p class="ql-align-center"><strong><em><u>testd</u></em></strong></p>';
const processedHtml = quillHtml;
const htmlString = `<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <title>Document</title>
    </head>
    <body>
       ${processedHtml} 
    </body>
</html>`;

function classToInlineConvert(inputString) {
    const cssFilePath = "./quill.core.css";
    const cssContent = fs.readFileSync(cssFilePath, "utf8");

    const parsedCSS = css.parse(cssContent);
    console.log(parsedCSS);
    const classRules = {};

    parsedCSS.stylesheet.rules.forEach((rule) => {
        if (rule.type === "rule" && rule.selectors) {
            rule.selectors.forEach((selector) => {
                if (selector.startsWith(".")) {
                    const className = selector.substring(1);
                    classRules[className] = {};

                    rule.declarations.forEach((decl) => {
                        if (decl.type === "declaration") {
                            classRules[className][decl.property] = decl.value;
                        }
                    });
                }
            });
        }
    });
    console.log(classRules);

    const $ = cheerio.load(inputString);

    $("[class]").each(function () {
        const element = $(this);
        const classNames = element.attr("class").split(" ");
        let inlineStyles = "";

        classNames.forEach((className) => {
            if (classRules[className]) {
                Object.entries(classRules[className]).forEach(
                    ([property, value]) => {
                        inlineStyles += `${property}: ${value}; `;
                    }
                );
            }
        });

        if (inlineStyles) {
            element.attr("style", inlineStyles.trim());
        }
        element.removeAttr("class");
    });

    return $.html();
}

const convertedHtml = classToInlineConvert(htmlString);

(async () => {
    const fileBuffer = await HTMLtoDOCX(convertedHtml, null, {
        table: { row: { cantSplit: true } },
        footer: true,
        pageNumber: true,
    });

    fs.writeFile(filePath, fileBuffer, (error) => {
        if (error) {
            console.log("Docx file creation failed");
            return;
        }
        console.log("Docx file created successfully");
    });
})();
