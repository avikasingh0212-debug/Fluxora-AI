(function () {
  const registry = window.FluxoraWorkspaceRegistry;
  if (!registry) return;

  registry.register('upload', function (container, state) {
    container.innerHTML = `
      <div class="workspace-shell">
        <section class="panel">
          <div class="section-head"><h3>Upload Dataset</h3><span class="tag">CSV / JSON</span></div>
          <label class="dropzone" id="uploadDropZone" for="workspaceFileInput">Drop files here or click to upload</label>
          <input type="file" id="workspaceFileInput" accept=".csv,.json" hidden />
          <div class="hero-actions" style="margin-top:12px;">
            <button class="primary-btn" id="processUploadBtn">Analyze uploaded file</button>
            <button class="ghost-btn" onclick="window.FluxoraWorkspaceManager.switchWorkspace('analysis')">View analysis</button>
          </div>
        </section>
        <section class="panel" style="margin-top:16px;">
          <div class="section-head"><h3>Current state</h3><span class="tag">Persistent</span></div>
          <div class="insight-item"><strong>Loaded dataset</strong><div>${state.uploadedData ? state.uploadedData.name : 'No dataset loaded yet.'}</div></div>
          <div class="insight-item"><strong>Saved preferences</strong><div>${Object.keys(state.preferences || {}).length ? 'Preferences are stored in the shared app state.' : 'No preferences recorded yet.'}</div></div>
        </section>
      </div>
    `;

    const fileInput = document.getElementById('workspaceFileInput');
    const dropZone = document.getElementById('uploadDropZone');
    const processBtn = document.getElementById('processUploadBtn');

    const handleUpload = (file) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.uploadedData = { name: file.name, content: reader.result };
        state.analysis = {
          datasetType: 'Uploaded Dataset',
          qualityScore: 83,
          insights: [
            { title: 'Dataset prepared', detail: 'The uploaded file is now available to the workspace.' },
            { title: 'State preserved', detail: 'Switching modules will keep this data intact.' }
          ],
          risks: [
            { name: 'Completeness', score: 27, level: 'Medium', color: '#f59e0b' }
          ],
          forecast: { value: 980000, summary: ['Forecast data is ready', 'Use the reports workspace to expand it'] }
        };
        state.preferences.lastUpload = file.name;
        container.innerHTML = container.innerHTML;
        window.FluxoraWorkspaceManager.switchWorkspace('analysis');
      };
      reader.readAsText(file);
    };

    fileInput?.addEventListener('change', (event) => handleUpload(event.target.files?.[0]));
    processBtn?.addEventListener('click', () => handleUpload(fileInput?.files?.[0]));
    ['dragenter', 'dragover'].forEach((eventName) => {
      dropZone?.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.style.transform = 'scale(1.01)';
      });
    });
    ['dragleave', 'drop'].forEach((eventName) => {
      dropZone?.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.style.transform = 'scale(1)';
      });
    });
    dropZone?.addEventListener('drop', (event) => {
      const files = event.dataTransfer?.files;
      if (files?.length) handleUpload(files[0]);
    });
  });
})();
