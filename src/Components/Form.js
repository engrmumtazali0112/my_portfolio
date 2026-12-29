// src/Components/Form.js
import React, { useEffect, useRef, useState } from "react";
import {
  FaCheck,
  FaCloudUploadAlt,
  FaExclamationCircle,
  FaFileArchive,
  FaFileImage,
  FaFilePdf,
  FaFileWord,
  FaInfoCircle,
  FaPaperPlane,
  FaTimes,
} from "react-icons/fa";
import "./FormStyles.css";
import emailjs from "@emailjs/browser";
import BookConsultation from "./BookConsultation";
import site from "../config/site";

const EMAILJS_SERVICE_ID = process.env.REACT_APP_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = process.env.REACT_APP_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = process.env.REACT_APP_EMAILJS_PUBLIC_KEY;

/*
 * Attachments: the file is sent with emailjs.sendForm() as a form file field
 * named "attachment", plus "attachment_name" with its file name. The EmailJS
 * template needs a matching "Form File Attachment" (Attachments tab):
 *   Parameter name: attachment      Filename: {{attachment_name}}
 *
 * This also needs a paid EmailJS plan, and the browser can't detect the plan or
 * the template setup. REACT_APP_EMAILJS_ATTACHMENT_MAX_KB turns delivery on and
 * gives the plan's limit (Dec 2026: Personal 500, Professional 2048, Business
 * 5120 to match the form's own 5 MB cap). While it is empty, or for a file over
 * it, only the file's name, size and type are sent and the form says so.
 */
const ATTACHMENT_LIMIT_BYTES =
  (Number(process.env.REACT_APP_EMAILJS_ATTACHMENT_MAX_KB) || 0) * 1024;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_MESSAGE_LENGTH = 1000;

const FILE_TYPES = {
  pdf: { label: "PDF", Icon: FaFilePdf },
  doc: { label: "Word document", Icon: FaFileWord },
  docx: { label: "Word document", Icon: FaFileWord },
  png: { label: "PNG image", Icon: FaFileImage },
  jpg: { label: "JPG image", Icon: FaFileImage },
  jpeg: { label: "JPG image", Icon: FaFileImage },
  zip: { label: "ZIP archive", Icon: FaFileArchive },
};

// Browsers may report an empty or generic type for .doc and .zip files, so
// those two values pass and the extension check decides.
const ALLOWED_MIME_TYPES = [
  "",
  "application/octet-stream",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "application/zip",
  "application/x-zip-compressed",
];

const FILE_ACCEPT = Object.keys(FILE_TYPES)
  .map((ext) => `.${ext}`)
  .join(",");

const EMPTY_FIELDS = { name: "", email: "", subject: "", message: "" };

const getFileType = (file) =>
  FILE_TYPES[file.name.split(".").pop().toLowerCase()];

const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const validateFile = (file) => {
  if (!getFileType(file) || !ALLOWED_MIME_TYPES.includes(file.type))
    return `"${file.name}" isn't a supported file type. Use PDF, DOC, PNG, JPG, or ZIP.`;
  if (file.size > MAX_FILE_BYTES)
    return `"${file.name}" is larger than 5 MB. Choose a smaller file.`;
  if (file.size === 0)
    return `"${file.name}" is empty. Choose another file.`;
  return "";
};

const validateFields = (fields) => {
  const e = {};
  if (!fields.name.trim()) e.name = "Full name is required";
  if (!fields.email.trim()) e.email = "Email is required";
  else if (!/^\S+@\S+\.\S+$/.test(fields.email.trim()))
    e.email = "Enter a valid email";
  if (!fields.subject.trim()) e.subject = "Subject is required";
  if (!fields.message.trim()) e.message = "Message is required";
  else if (fields.message.length > MAX_MESSAGE_LENGTH)
    e.message = `Keep your message under ${MAX_MESSAGE_LENGTH} characters`;
  return e;
};

const canDeliver = (file) => file.size <= ATTACHMENT_LIMIT_BYTES;

const buildMessage = (message, file) => {
  if (!file) return message;
  const label = canDeliver(file)
    ? "Attachment"
    : "Attachment (name only, file not included)";
  const details = `${formatFileSize(file.size)}, ${getFileType(file).label}`;
  return `${message}\n\n---\n${label}: ${file.name} (${details})`;
};

// sendForm() reads a <form>, so build one holding the template's field names.
const buildAttachmentForm = (params, file) => {
  const form = document.createElement("form");
  Object.entries({ ...params, attachment_name: file.name }).forEach(
    ([name, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    }
  );
  const files = new DataTransfer();
  files.items.add(file);
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.name = "attachment";
  fileInput.files = files.files;
  form.appendChild(fileInput);
  return form;
};

const EmailLink = ({ subject }) => (
  <a
    className="form-link"
    href={`mailto:${site.email}${
      subject ? `?subject=${encodeURIComponent(subject)}` : ""
    }`}
  >
    {site.email}
  </a>
);

const FieldError = ({ id, children }) =>
  children ? (
    <span className="error-msg" id={id} role="alert">
      <FaExclamationCircle aria-hidden="true" />
      <span>{children}</span>
    </span>
  ) : null;

const Form = () => {
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [sent, setSent] = useState({
    name: "",
    subject: "",
    fileName: "",
    delivered: false,
  });
  const [isDragging, setIsDragging] = useState(false);

  const formRef = useRef(null);
  const fileInputRef = useRef(null);
  const dropzoneRef = useRef(null);
  const resultRef = useRef(null);

  // Move focus to the outcome so keyboard and screen reader users land on it.
  useEffect(() => {
    if (status === "success" || status === "error") resultRef.current?.focus();
  }, [status]);

  const isLoading = status === "loading";
  const FileIcon = file ? getFileType(file).Icon : null;

  const fieldProps = (name, hintId) => ({
    id: `contact-${name}`,
    name,
    value: fields[name],
    onChange: handleChange,
    className: errors[name] ? "error" : "",
    "aria-required": true,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby":
      [errors[name] && `contact-${name}-error`, hintId]
        .filter(Boolean)
        .join(" ") || undefined,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // An invalid pick shows an error and leaves any earlier valid file in place.
  const selectFiles = (fileList) => {
    if (isLoading || !fileList.length) return;
    const fileError =
      fileList.length > 1
        ? "Attach one file at a time. Put several files in a ZIP."
        : validateFile(fileList[0]);
    setErrors((prev) => ({ ...prev, file: fileError }));
    if (!fileError) setFile(fileList[0]);
  };

  const handleFileInput = (e) => {
    selectFiles(e.target.files);
    e.target.value = ""; // lets the same file be picked again after removal
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isLoading) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    selectFiles(e.dataTransfer.files);
  };

  const removeFile = () => {
    setFile(null);
    setErrors((prev) => ({ ...prev, file: "" }));
    dropzoneRef.current?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    const errs = validateFields(fields);
    const fileError = file ? validateFile(file) : "";
    if (fileError) errs.file = fileError;
    if (Object.keys(errs).length) {
      setErrors(errs);
      const firstField = Object.keys(EMPTY_FIELDS).find((name) => errs[name]);
      if (firstField) formRef.current.elements[firstField].focus();
      else dropzoneRef.current?.focus();
      return;
    }

    setErrors({});
    setStatus("loading");

    const params = {
      from_name: fields.name.trim(),
      from_email: fields.email.trim(),
      subject: fields.subject.trim(),
      message: buildMessage(fields.message, file),
      // The template also expects these; the form doesn't ask for them.
      phone: "Not provided",
      company: "Not provided",
      service: "Not selected",
    };
    const delivered = Boolean(file) && canDeliver(file);

    try {
      if (delivered) {
        await emailjs.sendForm(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          buildAttachmentForm(params, file),
          EMAILJS_PUBLIC_KEY
        );
      } else {
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          params,
          EMAILJS_PUBLIC_KEY
        );
      }

      setSent({
        name: fields.name.trim(),
        subject: fields.subject.trim(),
        fileName: file ? file.name : "",
        delivered,
      });
      setFields(EMPTY_FIELDS);
      setFile(null);
      setStatus("success");
    } catch (err) {
      // Only the service's reply is logged, never the message or file.
      console.error("EmailJS send failed:", err?.status, err?.text);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="form-container">
        <div className="success-card">
          <div className="success-icon">
            <FaCheck aria-hidden="true" />
          </div>
          <h2 className="success-title" ref={resultRef} tabIndex={-1}>
            Message sent
          </h2>
          <p className="success-subtext">
            Thanks, <strong>{sent.name}</strong>. I'll get back to you within 24
            hours.
          </p>
          {sent.fileName && (
            <p className="file-note">
              <FaInfoCircle aria-hidden="true" />
              <span>
                {sent.delivered ? (
                  <>
                    <strong>{sent.fileName}</strong> was sent with your message.
                  </>
                ) : (
                  <>
                    Only the name of <strong>{sent.fileName}</strong> was sent.
                    Please email the file to{" "}
                    <EmailLink subject={sent.subject} />.
                  </>
                )}
              </span>
            </p>
          )}
          <button
            type="button"
            className="btn-reset"
            onClick={() => setStatus("idle")}
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <div className="form-wrapper-simple">
        <div className="form-header">
          <div className="form-eyebrow">{"// contact"}</div>
          <h2>Get in touch.</h2>
          <p>Have a project in mind or want to collaborate? Let's talk.</p>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} noValidate>
          <fieldset className="form-fields" disabled={isLoading}>
            <div className="form-row">
              <div className="input-group">
                <label htmlFor="contact-name">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Your Name"
                  autoComplete="name"
                  {...fieldProps("name")}
                />
                <FieldError id="contact-name-error">{errors.name}</FieldError>
              </div>
              <div className="input-group">
                <label htmlFor="contact-email">
                  Email Address <span className="required">*</span>
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  {...fieldProps("email")}
                />
                <FieldError id="contact-email-error">{errors.email}</FieldError>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="contact-subject">
                Subject <span className="required">*</span>
              </label>
              <input
                type="text"
                placeholder="Project Collaboration"
                autoComplete="off"
                {...fieldProps("subject")}
              />
              <FieldError id="contact-subject-error">
                {errors.subject}
              </FieldError>
            </div>

            <div className="input-group">
              <label htmlFor="contact-message">
                Message <span className="required">*</span>
              </label>
              <textarea
                rows="5"
                placeholder="Tell me about your project..."
                maxLength={MAX_MESSAGE_LENGTH}
                {...fieldProps("message", "contact-message-count")}
              />
              <div className="field-footer">
                <FieldError id="contact-message-error">
                  {errors.message}
                </FieldError>
                <span className="char-count" id="contact-message-count">
                  {fields.message.length} / {MAX_MESSAGE_LENGTH}
                </span>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="contact-file" id="contact-file-label">
                Upload a file (optional)
              </label>
              <input
                ref={fileInputRef}
                id="contact-file"
                type="file"
                accept={FILE_ACCEPT}
                onChange={handleFileInput}
                hidden
              />
              <button
                ref={dropzoneRef}
                type="button"
                className={[
                  "dropzone",
                  isDragging && "dragging",
                  errors.file && "error",
                  file && "compact",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-labelledby="contact-file-label contact-file-action"
                aria-describedby={`contact-file-hint${
                  errors.file ? " contact-file-error" : ""
                }${file ? " contact-file-note" : ""}`}
                onClick={() => fileInputRef.current.click()}
                onDragEnter={handleDragOver}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <FaCloudUploadAlt className="dropzone-icon" aria-hidden="true" />
                <span className="dropzone-text">
                  <span id="contact-file-action" className="dropzone-action">
                    {file ? "Replace file" : "Click to browse"}
                    <span className="dropzone-or"> or drag and drop</span>
                  </span>
                  <span id="contact-file-hint" className="dropzone-hint">
                    PDF, DOC, PNG, JPG, or ZIP — max 5 MB.
                  </span>
                </span>
              </button>
              <FieldError id="contact-file-error">{errors.file}</FieldError>

              {file && (
                <>
                  <div className="file-chip">
                    <FileIcon className="file-chip-icon" aria-hidden="true" />
                    <span className="file-chip-text">
                      <span className="file-chip-name" title={file.name}>
                        {file.name}
                      </span>
                      <span className="file-chip-size">
                        {formatFileSize(file.size)}
                      </span>
                    </span>
                    <button
                      type="button"
                      className="file-chip-remove"
                      aria-label="Remove attached file"
                      onClick={removeFile}
                    >
                      <FaTimes aria-hidden="true" />
                    </button>
                  </div>
                  <p className="file-note" id="contact-file-note">
                    <FaInfoCircle aria-hidden="true" />
                    <span>
                      {canDeliver(file) ? (
                        "This file will be sent with your message."
                      ) : (
                        <>
                          {ATTACHMENT_LIMIT_BYTES > 0 &&
                            `Files over ${formatFileSize(
                              ATTACHMENT_LIMIT_BYTES
                            )} can't be sent from here. `}
                          File name included; for direct file delivery, email me
                          at <EmailLink subject={fields.subject.trim()} />
                        </>
                      )}
                    </span>
                  </p>
                </>
              )}
            </div>

            {status === "error" && (
              <div
                className="form-alert"
                role="alert"
                ref={resultRef}
                tabIndex={-1}
              >
                <FaExclamationCircle aria-hidden="true" />
                <span>
                  <strong>
                    Your message{file ? " and file weren't" : " wasn't"} sent.
                  </strong>{" "}
                  Nothing you entered was lost. Try again
                  {file && ", remove the file"}, or email me at{" "}
                  <EmailLink subject={fields.subject.trim()} />.
                </span>
              </div>
            )}

            <button type="submit" className="btn-submit">
              {isLoading ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  Send Message
                  <FaPaperPlane aria-hidden="true" />
                </>
              )}
            </button>
          </fieldset>
        </form>

        {/* ═══════════════ CALENDLY CTA ═══════════════ */}
        <div className="form-book-consult">
          <div className="form-book-consult-divider">
            <span>or</span>
          </div>
          <BookConsultation
            variant="primary"
            label="Book a Free 30-min Call"
          />
          <p className="form-book-consult-hint">
            Prefer to talk? Book a free 30-minute Google Meet consultation.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Form;
