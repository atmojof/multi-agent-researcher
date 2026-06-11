document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const statusOllama = document.getElementById('status-ollama');
    const statusOllamaText = document.getElementById('status-ollama-text');
    const researchForm = document.getElementById('research-form');
    const topicInput = document.getElementById('topic-input');
    const clearInputBtn = document.getElementById('clear-input');
    const workspacePanels = document.getElementById('workspace-panels');
    const dialogueBoard = document.getElementById('dialogue-board');
    const stateBadge = document.getElementById('state-badge');
    const reportMarkup = document.getElementById('report-markup');
    const downloadReportBtn = document.getElementById('download-report-btn');
    
    // Stats elements
    const statResearcher = document.getElementById('stat-researcher');
    const statPlanner = document.getElementById('stat-planner');
    const statWriter = document.getElementById('stat-writer');
    const statEditor = document.getElementById('stat-editor');
    const statTotal = document.getElementById('stat-total');
    
    // Tab selectors
    const tabButtons = document.querySelectorAll('.v-tab');
    const tabPanes = document.querySelectorAll('.tab-pane');

    // Agent cards mapping for active highlights
    const agentCards = {
        'Supervisor': document.getElementById('agent-supervisor'),
        'Researcher Agent': document.getElementById('agent-researcher'),
        'Planner Agent': document.getElementById('agent-planner'),
        'Writer Agent': document.getElementById('agent-writer'),
        'Editor Agent': document.getElementById('agent-editor')
    };

    let generatedReport = '';
    let currentTopic = '';

    // Check system status
    checkSystemStatus();

    // Toggle Input clear button visibility
    topicInput.addEventListener('input', () => {
        clearInputBtn.style.display = topicInput.value ? 'block' : 'none';
    });

    // Clear input handler
    clearInputBtn.addEventListener('click', () => {
        topicInput.value = '';
        clearInputBtn.style.display = 'none';
        topicInput.focus();
    });

    // Suggestion pills click
    document.querySelectorAll('.suggestion-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            const topic = pill.getAttribute('data-topic');
            topicInput.value = topic;
            clearInputBtn.style.display = 'block';
            
            // Auto submit
            researchForm.dispatchEvent(new Event('submit'));
        });
    });

    // Tab switcher
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const targetPane = document.getElementById(btn.getAttribute('data-tab'));
            targetPane.classList.add('active');
        });
    });

    // Download Report Button
    downloadReportBtn.addEventListener('click', () => {
        if (!generatedReport) return;
        const blob = new Blob([generatedReport], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const filename = currentTopic.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_research_report.md';
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // Form submit handler
    researchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const topicText = topicInput.value.trim();
        if (!topicText) return;

        currentTopic = topicText;

        // Reset workspace panels
        dialogueBoard.innerHTML = '';
        reportMarkup.innerHTML = `
            <div class="dialogue-placeholder">
                <i class="fa-solid fa-spinner fa-spin" style="font-size: 2.2rem; color: var(--primary); margin-bottom: 12px;"></i>
                <p>Establishing agent connection. Awaiting supervisor loop init...</p>
            </div>
        `;
        statResearcher.textContent = '0';
        statPlanner.textContent = '0';
        statWriter.textContent = '0';
        statEditor.textContent = '0';
        statTotal.textContent = '0';
        
        // Adjust badge
        stateBadge.textContent = 'Initializing';
        stateBadge.className = 'badge';
        downloadReportBtn.disabled = true;

        workspacePanels.style.display = 'grid';
        workspacePanels.scrollIntoView({ behavior: 'smooth' });

        // Disable search controls
        const submitBtn = researchForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Researching';

        // Clear active states on agent cards
        Object.values(agentCards).forEach(card => card.classList.remove('active'));

        try {
            const response = await fetch('/api/research', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic: topicText })
            });

            const data = await response.json();

            if (response.ok) {
                // Sequentially animate the agent-to-agent dialogue
                await animateCollaborationLogs(data.logs, data.report, data.stats);
            } else {
                showError('Research failed: ' + data.detail);
            }
        } catch (err) {
            showError('Network error connecting to research server: ' + err.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<span>Begin Autonomous Loop</span> <i class="fa-solid fa-play"></i>';
        }
    });

    // Helper: Ping status API
    async function checkSystemStatus() {
        try {
            const res = await fetch('/api/status');
            const data = await res.json();
            if (data.ollama_connected) {
                statusOllama.className = 'status-indicator online';
                statusOllamaText.textContent = 'Ollama Active';
            } else {
                statusOllama.className = 'status-indicator warning';
                statusOllamaText.textContent = 'Ollama Offline (Using local rules)';
            }
        } catch (err) {
            statusOllama.className = 'status-indicator offline';
            statusOllamaText.textContent = 'Disconnected';
        }
    }

    // Helper: Delay timer
    const delay = ms => new Promise(res => setTimeout(res, ms));

    // Helper: Animate communication logs sequentially
    async function animateCollaborationLogs(logs, report, stats) {
        stateBadge.textContent = 'Autonomous Loop Active';
        stateBadge.className = 'badge badge-success';

        for (let i = 0; i < logs.length; i++) {
            const log = logs[i];
            const sender = log.from;
            const recipient = log.to;
            const message = log.message;

            // Highlight sender agent card in the sidebar
            Object.keys(agentCards).forEach(key => {
                if (key === sender) {
                    agentCards[key].classList.add('active');
                } else {
                    agentCards[key].classList.remove('active');
                }
            });

            // Append log bubble
            appendDialogueBubble(sender, recipient, message);

            // Stagger report previews dynamically based on current agent
            updateDocumentPreviewStagger(sender, report);

            // Stagger delay (gives a premium AI reasoning feel)
            await delay(1200);
        }

        // All agents finished. Reset cards highlight.
        Object.values(agentCards).forEach(card => card.classList.remove('active'));

        // Update state
        stateBadge.textContent = 'Finished';
        stateBadge.className = 'badge badge-success';

        // Render final document
        generatedReport = report;
        reportMarkup.innerHTML = marked.parse(report);
        downloadReportBtn.disabled = false;

        // Render stats counters
        statResearcher.textContent = stats.researcher_tokens.toLocaleString();
        statPlanner.textContent = stats.planner_tokens.toLocaleString();
        statWriter.textContent = stats.writer_tokens.toLocaleString();
        statEditor.textContent = stats.editor_tokens.toLocaleString();
        statTotal.textContent = stats.total_tokens_consumed.toLocaleString();
    }

    // Helper: Appends communication bubble to board
    function appendDialogueBubble(sender, recipient, message) {
        const bubble = document.createElement('div');
        bubble.className = 'board-bubble state-active';

        // Find CSS color variables / icons based on agent name
        let avatarClass = 'supervisor';
        let avatarIcon = 'fa-crown';
        
        if (sender.includes('Researcher')) {
            avatarClass = 'researcher';
            avatarIcon = 'fa-magnifying-glass';
        } else if (sender.includes('Planner')) {
            avatarClass = 'planner';
            avatarIcon = 'fa-folder-tree';
        } else if (sender.includes('Writer')) {
            avatarClass = 'writer';
            avatarIcon = 'fa-pen-nib';
        } else if (sender.includes('Editor')) {
            avatarClass = 'editor';
            avatarIcon = 'fa-spell-check';
        }

        const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

        bubble.innerHTML = `
            <div class="bubble-icon ${avatarClass}">
                <i class="fa-solid ${avatarIcon}"></i>
            </div>
            <div class="bubble-msg-box">
                <div class="bubble-header">
                    <div>
                        <span class="bubble-sender">${sender}</span>
                        <span class="bubble-direction">➔</span>
                        <span class="bubble-recipient">${recipient}</span>
                    </div>
                    <span class="bubble-time">${timestamp}</span>
                </div>
                <div class="bubble-text">${message}</div>
            </div>
        `;
        
        // De-activate previous bubble borders
        const prevBubbles = dialogueBoard.querySelectorAll('.board-bubble');
        prevBubbles.forEach(b => b.classList.remove('state-active'));

        dialogueBoard.appendChild(bubble);
        dialogueBoard.scrollTop = dialogueBoard.scrollHeight;
    }

    // Helper: Renders placeholder document snippets as workflow steps execute
    function updateDocumentPreviewStagger(sender, finalReport) {
        if (sender.includes('Researcher')) {
            reportMarkup.innerHTML = `
                <div class="dialogue-placeholder">
                    <i class="fa-solid fa-magnifying-glass fa-spin-pulse" style="font-size: 2.2rem; color: var(--primary); margin-bottom: 12px;"></i>
                    <p>Researcher Agent is cataloging sources, parsing bibliographies, and drafting contextual notes...</p>
                </div>
            `;
        } else if (sender.includes('Planner')) {
            reportMarkup.innerHTML = `
                <div class="dialogue-placeholder">
                    <i class="fa-solid fa-folder-tree fa-fade" style="font-size: 2.2rem; color: var(--primary); margin-bottom: 12px;"></i>
                    <p>Planner Agent is organizing research nodes into a 4-chapter structural outline...</p>
                </div>
            `;
        } else if (sender.includes('Writer')) {
            reportMarkup.innerHTML = `
                <div class="dialogue-placeholder">
                    <i class="fa-solid fa-pen-nib fa-bounce" style="font-size: 2.2rem; color: var(--primary); margin-bottom: 12px;"></i>
                    <p>Writer Agent is drafting descriptive chapter content and expanding outline paragraphs...</p>
                </div>
            `;
        } else if (sender.includes('Editor')) {
            reportMarkup.innerHTML = `
                <div class="dialogue-placeholder">
                    <i class="fa-solid fa-spell-check fa-fade" style="font-size: 2.2rem; color: var(--primary); margin-bottom: 12px;"></i>
                    <p>Editor Agent is fact-checking bibliography data, formatting subheaders, and writing the Executive Summary...</p>
                </div>
            `;
        }
    }

    // Helper: Render error feedback
    function showError(message) {
        stateBadge.textContent = 'Error';
        stateBadge.className = 'badge badge-danger';
        reportMarkup.innerHTML = `
            <div class="error-message" style="color: #f87171; text-align: center; padding: 40px;">
                <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; margin-bottom: 12px;"></i>
                <p>${message}</p>
            </div>
        `;
    }
});
