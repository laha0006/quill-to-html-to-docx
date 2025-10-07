const mammoth = require("mammoth");
const fs = require("fs");

function transformElement(element) {
    if (element.type === "paragraph" && element.alignment === "center") {
        console.log(">>>>>> CENTER ALIGNED?");
        element.styleName = "Centered";
        if (!element.attributes) {
            element.attributes = {};
        }

        // Add the center-align class
        if (!element.attributes.class) {
            element.attributes.class = "center-align";
        } else if (!element.attributes.class.includes("center-align")) {
            element.attributes.class += " center-align";
        }
        console.log("ELEMENT: ", element);
    }

    if (element.children) {
        element.children = element.children.map(transformElement);
    }

    return element;
}

const options = {
    transformDocument: (document) => {
        if (document.children) {
            document.children = document.children.map(transformElement);
        }
        return document;
    },
    styleMap: [
        // Map center-aligned paragraphs to a custom class
        "p[style-name='Centered'] => p.center-align",
        "b => strong",
        "u => u",
    ],
};

mammoth
    .convertToHtml({ path: "example.docx" }, options)
    .then(function (result) {
        const html = result.value;
        fs.writeFileSync("output.html", html);
        console.log("Conversion complete with center alignment classes added");
    })
    .catch(function (error) {
        console.error(error);
    });
