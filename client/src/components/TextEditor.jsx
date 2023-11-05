import { Editor } from "@tinymce/tinymce-react";
import { PropTypes } from "prop-types";
import { EDITOR_API_KEY } from "../config";

const TextEditor = ({ height, value, setValue }) => {
    return (
        <Editor
            value={value}
            // onInit={(evt, editor) => (textEditorRef.current = editor)}
            apiKey={EDITOR_API_KEY}
            init={{
                plugins:
                    "ai tinycomments mentions anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount checklist mediaembed casechange export formatpainter pageembed permanentpen footnotes advtemplate advtable advcode editimage tableofcontents mergetags powerpaste tinymcespellchecker autocorrect a11ychecker typography inlinecss",
                toolbar:
                    "undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table mergetags | align lineheight | tinycomments | checklist numlist bullist indent outdent | emoticons charmap | removeformat",
                tinycomments_mode: "embedded",
                tinycomments_author: "Author name",

                ai_request: (request, respondWith) =>
                    respondWith.string(() =>
                        Promise.reject("See docs to implement AI Assistant")
                    ),

                height,
            }}
            onEditorChange={(newValue, editor) => setValue(newValue)}
        />
    );
};

TextEditor.propTypes = {
    value: PropTypes.string.isRequired,
    setValue: PropTypes.func.isRequired,
    height: PropTypes.number.isRequired,
};

export default TextEditor;
