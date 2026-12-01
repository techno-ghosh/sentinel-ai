import { useState } from "react";
import { MAX_FILE_SIZE } from "../../constants/upload";
import { apiPost } from "../../services/api";
import type { SSHLogEvent } from "../../types/SSHLogEvent";
import type { LogUploadResponse } from "../../types/LogUploadResponse";
import "./LogFileUpload.css";

interface LogFileUploadProps{
    onUploadSuccess: (response: LogUploadResponse<SSHLogEvent>) => void;
}


function LogFileUpload({ onUploadSuccess }: LogFileUploadProps) {
    
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState<boolean>(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [year, setYear] = useState<string>("");
    const [timezoneOffset, setTimezoneOffset] = useState<string>("");

    function handleFileChange(file: File): boolean {
        if(file.size > MAX_FILE_SIZE) {
            alert("File Size Exceeds 10 MB limit")
            setSelectedFile(null);
            return false;
        } 

        const allowedExtensions = [".log", ".txt"];
        const isAllowed = allowedExtensions.some(extension =>
            file.name.toLowerCase().endsWith(extension)
        );

        if(!isAllowed) {
            alert("Unsupported File Type")
            setSelectedFile(null)
            return false;
        }

        setSelectedFile(file)
        return true;
    }

    async function uploadFile() {
        if(selectedFile === null) return;
        setErrorMessage(null);
        setSuccessMessage(null);
        const yearRegex = /^\d{4}$/;
        const timezoneRegex = /^[+-]\d{2}:\d{2}$/;
        if(year.trim() !== "" && timezoneOffset.trim() === "") {
            setErrorMessage("Please provide Timezone offset")
            return;
        }

        if(year.trim()!=="" && !yearRegex.test(year.trim())) {
                setErrorMessage("Invalid Year format")
                return;
            }

        if(timezoneOffset.trim()!=="" && year.trim() === "") {
            setErrorMessage("Please provide Year")
            return;
        }
        if(timezoneOffset.trim()!=="") {
            if(!timezoneRegex.test(timezoneOffset)){
                setErrorMessage("Invalid timezone offset")
                return;
            }
            const [hours, minutes] = timezoneOffset.trim().slice(1).split(":");
            if(Number(hours) > 23) {
                setErrorMessage("Hours cannot exceed 23")
                return
            }
            if(Number(minutes) > 59) {
                setErrorMessage("Minutes cannot exceed 59")
                return
            }
        }
        

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append("file",selectedFile);
            if(year.trim() !== "" && timezoneOffset.trim()!== "") {
                formData.append("year", year.trim())
                formData.append("timezoneOffset", timezoneOffset.trim())
            }
            
            const response = await apiPost<LogUploadResponse<SSHLogEvent>>("/api/logs/upload",formData);
            onUploadSuccess(response);
            setSuccessMessage("File Uploaded Successfully");
        } catch(error) {

            (error instanceof Error) ? setErrorMessage(error.message) : setErrorMessage("File Upload Failed")
        
        } finally {
            setIsUploading(false);
        }

        
    }


    return (
        <section className="log-upload-panel">
            <h2>Upload Security Logs</h2>
            <p className="log-upload-description">
                Upload SSH authentication logs to detect suspicious activity.
            </p>
            <label className="log-upload-dropzone">
            <span className="log-upload-title">
                Choose a log file
            </span>

            <span className="log-upload-hint">
                Supported formats: .log and .txt
            </span>

            <span className="log-upload-hint">
                Maximum file size: 10 MB
            </span>

            <input type="file" className="log-upload-file-input" onChange={(event) => {
                const file = event.target.files?.[0];
                if(file) {
                     const fileUploadStatus = handleFileChange(file);
                     if(fileUploadStatus === false) 
                        { event.target.value = "" }
                    } 
            }} />
        </label>
            <div className="log-upload-metadata">
                 <label className="log-upload-field">
                <span>Year (optional)</span>
                <input
                    type="text"
                    placeholder="e.g. 2026"
                    value={year}
                    onChange={(event) => setYear(event.target.value)}
                />
            </label>

            <label className="log-upload-field">
                <span>Timezone offset (optional)</span>
                <input
                    type="text"
                    placeholder="e.g. +05:30"
                    value={timezoneOffset}
                    onChange={(event) => setTimezoneOffset(event.target.value)}
                />
            </label>

            </div>
            <p className="log-upload-hint">
                Provide both fields when analyzing traditional syslog timestamps.
            </p>
            <button
                className="log-upload-button"
                onClick={uploadFile}
                disabled={selectedFile === null || isUploading}
            >
                {isUploading ? "Analyzing..." : "Upload & Analyze"}
            </button>
            {selectedFile && (
                <p className="log-upload-filename">
                    Selected file: {selectedFile.name}
                </p>
            )}

            {successMessage && (
                <p className="log-upload-success" role="status">
                    {successMessage}
                </p>
            )}

            {errorMessage && (
                <p className="log-upload-error" role="alert">
                    {errorMessage}
                </p>
            )}

        </section>
    )
}


export default LogFileUpload;