(function () {
    const registry = window.FluxoraWorkspaceRegistry;
    if (!registry) return;
    const SUPPORTED_TYPES = ["csv", "json", "xlsx"];
    const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
    registry.register("upload", function (container, state) {
        container.innerHTML = `
        <div class="workspace-shell">
            <section class="panel">
                <div class="section-head">
                    <h3>Upload Dataset</h3>
                    <span class="tag">
                        CSV • Excel • JSON
                    </span>
                </div>
                <label
                    class="dropzone"
                    id="uploadDropZone">
                    <div class="upload-title">
                        Drop files here
                    </div>
                    <div class="upload-subtitle">
                        or click to browse
                    </div>
                </label>
                <input
                    hidden
                    id="workspaceFileInput"
                    type="file"
                    accept=".csv,.json,.xlsx"
                />
                <div
                    id="uploadStatus"
                    class="upload-status"
                    style="margin-top:12px;">
                    Waiting for dataset...
                </div>
                <div
                    id="uploadMeta"
                    class="upload-meta"
                    style="margin-top:8px;">
                </div>
                <div
                    class="hero-actions"
                    style="margin-top:18px;">
                    <button
                        id="processUploadBtn"
                        class="primary-btn"
                        disabled>
                        Analyze Dataset
                    </button>
                    <button
                        class="ghost-btn"
                        onclick="window.FluxoraWorkspaceManager.switchWorkspace('analysis')">
                        View Analysis
                    </button>
                </div>
            </section>
            <section
                class="panel"
                style="margin-top:18px;">
                <div class="section-head">
                    <h3>
                        Current Session
                    </h3>
                    <span class="tag">
                        Persistent
                    </span>
                </div>
                <div class="insight-list">
                    <div class="insight-item">
                        <strong>Dataset</strong>
                        <div id="currentDataset">
                            ${
                                state.uploadedData
                                    ? state.uploadedData.name
                                    : "No dataset loaded"
                            }
                        </div>
                    </div>
                    <div class="insight-item">
                        <strong>Preferences</strong>
                        <div>
                            ${
                                Object.keys(state.preferences || {}).length
                                    ? "Preferences loaded"
                                    : "No saved preferences"
                            }
                        </div>
                    </div>
                </div>
            </section>
        </div>
        `;
        const fileInput =
            container.querySelector("#workspaceFileInput");
        const dropZone =
            container.querySelector("#uploadDropZone");
        const processBtn =
            container.querySelector("#processUploadBtn");
        const uploadStatus =
            container.querySelector("#uploadStatus");
        const uploadMeta =
            container.querySelector("#uploadMeta");
        const datasetLabel =
            container.querySelector("#currentDataset");
        if (
            !fileInput ||
            !dropZone ||
            !processBtn
        ) {
            console.error("Upload workspace failed to initialize.");
            return;
        }
        let selectedFile = null;
        function setStatus(message, type = "info") {
            uploadStatus.textContent = message;
            uploadStatus.className =
                "upload-status " + type;
        }
        function setLoading(isLoading) {
            processBtn.disabled = isLoading;
            processBtn.textContent = isLoading
                ? "Analyzing..."
                : "Analyze Dataset";
        }
        function formatBytes(bytes) {
            if (!bytes) return "0 B";
            const units = [
                "B",
                "KB",
                "MB",
                "GB"
            ];
            let index = 0;
            while (
                bytes >= 1024 &&
                index < units.length - 1
            ) {
                bytes /= 1024;
                index++;
            }
            return bytes.toFixed(2) + " " + units[index];
        }
        function updateFilePreview(file) {
            if (!file) {
                uploadMeta.innerHTML = "";
                return;
            }
            uploadMeta.innerHTML = `
                <div class="insight-item">
                    <strong>${file.name}</strong>
                    <div>
                        ${formatBytes(file.size)}
                        •
                        ${file.type || "Unknown"}
                    </div>
                </div>
            `;
            datasetLabel.textContent = file.name;
        }
        function validateFile(file) {
            if (!file)
                return false;
            const extension =
                file.name
                    .split(".")
                    .pop()
                    .toLowerCase();
            if (
                !SUPPORTED_TYPES.includes(extension)
            ) {
                setStatus(
                    "Unsupported file format.",
                    "negative"
                );
                return false;
            }
            if (
                file.size > MAX_FILE_SIZE
            ) {
                setStatus(
                    "Maximum upload size is 20MB.",
                    "negative"
                );
                return false;
            }
            return true;
        }
        function isDuplicate(file) {
            if (!state.uploadedData)
                return false;
            return (
                state.uploadedData.name === file.name &&
                state.uploadedData.size === file.size
            );
        }
       function saveState() {
            window.FluxoraWorkspaceManager.setState({
                uploadedData: state.uploadedData,
                analysis: state.analysis,
                preferences: state.preferences
            });
            localStorage.setItem(
                "fluxora_state",
                JSON.stringify({
                    uploadedData: state.uploadedData,
                    analysis: state.analysis,
                    preferences: state.preferences
                })
            );
        }
        function parseFile(file) {
            return new Promise(function (resolve, reject) {
                const extension =
                    file.name
                        .split(".")
                        .pop()
                        .toLowerCase();
                const reader = new FileReader();
                reader.onerror = function () {
                    reject(
                        new Error("Unable to read file.")
                    );
                };
                reader.onload = function () {
                    try {
                        let dataset;
                        setStatus(
                            "Parsing dataset..."
                        );
                        if (extension === "xlsx") {
                            const workbook =
                                XLSX.read(
                                    reader.result,
                                    {
                                        type: "array"
                                    }
                                );
                            const sheet =
                                workbook.Sheets[
                                    workbook.SheetNames[0]
                                ];
                            dataset =
                                XLSX.utils.sheet_to_json(
                                    sheet,
                                    {
                                        defval: ""
                                    }
                                );
                        }
                        else if (extension === "json") {
                            dataset =
                                JSON.parse(
                                    reader.result
                                );
                            if (
                                !Array.isArray(dataset)
                            ) {
                                dataset = [dataset];
                            }
                        }
                        else {
                            const parsed =
                                Papa.parse(
                                    reader.result,
                                    {
                                        header: true,
                                        skipEmptyLines: true
                                    }
                                );
                            if (
                                parsed.errors.length
                            ) {
                                console.warn(
                                    parsed.errors
                                );
                            }
                            dataset = parsed.data;
                        }
                        if (
                            !dataset ||
                            !dataset.length
                        ) {
                            reject(
                                new Error(
                                    "Dataset is empty."
                                )
                            );
                            return;
                        }
                        resolve({
                            extension,
                            dataset
                        });
                    }
                    catch (error) {
                        reject(error);
                    }
                };
                if (extension === "xlsx") {
                    reader.readAsArrayBuffer(file);
                }
                else {
                    reader.readAsText(file);
                }
            });
        }
        async function runAnalysis(file) {
            try {
                setLoading(true);
                setStatus(
                    "Reading file..."
                );
                const result =
                    await parseFile(file);
                setStatus(
                    "Running AI analysis..."
                );
                const analysisInput =
                    Papa.unparse(
                        result.dataset
                    );
                const analysis =
                    window.FluxoraAnalysisEngine.analyze(
                        analysisInput,
                        file.name
                    );
                state.uploadedData = {
                    name: file.name,
                    type: result.extension,
                    size: file.size,
                    uploadedAt:
                        new Date().toISOString(),
                    content:
                        result.dataset
                };
                state.analysis =
                    analysis;
                state.preferences =
                    state.preferences || {};
                state.preferences.lastUpload =
                    file.name;
                saveState();
                setStatus(
                    "Analysis completed successfully.",
                    "positive"
                );
            }
            catch (error) {
                console.error(error);
                setStatus(
                    error.message ||
                    "Upload failed.",
                    "negative"
                );
            }
            finally {
                setLoading(false);
            }
        }
        async function handleUpload(file) {
            if (!validateFile(file))
                return;
            if (isDuplicate(file)) {
                setStatus(
                    "This dataset has already been uploaded.",
                    "warning"
                );
                return;
            }
            selectedFile = file;
            updateFilePreview(file);
            await runAnalysis(file);
        }
                function bindEvents() {
            fileInput.addEventListener("change", function () {
                const file = fileInput.files[0];
                if (!file)
                    return;
                selectedFile = file;
                updateFilePreview(file);
                processBtn.disabled = false;
                setStatus(
                    "Dataset ready for analysis."
                );
            });
            processBtn.addEventListener("click", function () {
                if (!selectedFile)
                    return;
                handleUpload(selectedFile);
            });
            dropZone.addEventListener("click", function () {
                fileInput.click();
            });
            [
                "dragenter",
                "dragover"
            ].forEach(function (eventName) {
                dropZone.addEventListener(eventName, function (event) {
                    event.preventDefault();
                    event.stopPropagation();
                    dropZone.classList.add("drag-active");
                });
            });
            [
                "dragleave",
                "drop"
            ].forEach(function (eventName) {
                dropZone.addEventListener(eventName, function (event) {
                    event.preventDefault();
                    event.stopPropagation();
                    dropZone.classList.remove("drag-active");
                });
            });
            dropZone.addEventListener("drop", function (event) {
                const files = event.dataTransfer.files;
                if (!files.length)
                    return;
                selectedFile = files[0];
                const dt = new DataTransfer();
                dt.items.add(selectedFile);
                fileInput.files = dt.files;
                updateFilePreview(selectedFile);
                processBtn.disabled = false;
                setStatus(
                    "Dataset ready for analysis."
                );
            });
        }
        bindEvents();
        if (state.uploadedData) {
            updateFilePreview({
                name: state.uploadedData.name,
                size: state.uploadedData.size,
                type: state.uploadedData.type
            });
            setStatus(
                "Previous dataset restored.",
                "positive"
            );
        }
        else {
            setStatus(
                "Waiting for dataset..."
            );
        }
    });
})();