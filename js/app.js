/**
 * Genome Explorer - Interactive Chromosome Visualization
 */

// Configuration for the genome visualization
var config = {
    organism: 'human',
    assembly: 'GRCh38',
    chromosomes: [
        '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
        '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
        '21', '22', 'X', 'Y'
    ],
    orientation: 'horizontal',
    showChromosomeLabels: true,
    showFullyBanded: true,
    showBandLabels: true,
    container: '#ideogram-container',
    chrWidth: 20,
    chrMargin: 6,
    chrHeight: 850,
    onLoad: function() {
        console.log('Genome Explorer loaded!');
        setupEventHandlers();
        addBandInteractivity();
        setupPatientHandlers();
    }
};

var ideogram;

// Initialize
try {
    ideogram = new Ideogram(config);
} catch (error) {
    console.error('Error:', error);
    showError('Failed to load genome data. Please refresh.');
}

/**
 * Setup button handlers
 */
function setupEventHandlers() {
    var searchBtn = document.getElementById('search-btn');
    var searchBox = document.getElementById('search-box');
    var resetBtn = document.getElementById('reset-btn');

    searchBtn.addEventListener('click', function() {
        performSearch(searchBox.value);
    });

    searchBox.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performSearch(searchBox.value);
    });

    resetBtn.addEventListener('click', function() {
        location.reload();
    });
}

/**
 * Add hover/click effects to chromosome bands
 */
function addBandInteractivity() {
    setTimeout(function() {
        var bands = document.querySelectorAll('.band');

        bands.forEach(function(band) {
            // Hover effect
            band.addEventListener('mouseenter', function(e) {
                showBandInfo(e.target);
                highlightBand(e.target);
            });

            band.addEventListener('mouseleave', function(e) {
                unhighlightBand(e.target);
            });

            // Click effect
            band.addEventListener('click', function(e) {
                showBandInfo(e.target);
                pulseEffect(e.target);
            });
        });
    }, 800);
}

/**
 * Highlight band on hover
 */
function highlightBand(band) {
    band.style.filter = 'brightness(1.2) drop-shadow(0 0 6px rgba(180, 246, 81, 0.5))';
}

function unhighlightBand(band) {
    band.style.filter = '';
}

/**
 * Pulse animation on click
 */
function pulseEffect(band) {
    band.style.animation = 'none';
    band.offsetHeight; // Trigger reflow
    band.style.animation = 'bandPulse 0.4s ease';
}

/**
 * Display band information in the panel
 */
function showBandInfo(bandElement) {
    var infoContent = document.getElementById('info-content');
    var bandId = bandElement.id || 'Unknown';
    var classList = bandElement.classList;

    // Parse band ID
    var parts = bandId.split('-');
    var chromosome = parts[0] ? parts[0].replace('chr', '') : '?';
    var bandName = parts.slice(1).join('-') || '?';

    // Get stain type
    var stainType = getStainType(classList);
    var stainColor = getStainColor(stainType.code);

    // Build the info HTML
    infoContent.innerHTML = `
        <div class="band-info">
            <div class="band-info-item">
                <span class="band-info-label">Chromosome</span>
                <span class="band-info-value">${chromosome}</span>
            </div>
            <div class="band-info-item">
                <span class="band-info-label">Band</span>
                <span class="band-info-value">${bandName}</span>
            </div>
            <div class="band-info-item">
                <span class="band-info-label">Type</span>
                <span class="band-info-value" style="display: flex; align-items: center; gap: 8px;">
                    <span style="width: 12px; height: 12px; border-radius: 3px; background: ${stainColor};"></span>
                    ${stainType.name}
                </span>
            </div>
            <div class="band-info-item">
                <span class="band-info-label">Location</span>
                <span class="band-info-value">${chromosome}${bandName}</span>
            </div>
        </div>
    `;
}

/**
 * Get stain type info from classes
 */
function getStainType(classList) {
    if (classList.contains('gneg')) return { name: 'Light (gneg)', code: 'gneg' };
    if (classList.contains('gpos25')) return { name: '25% Stain', code: 'gpos25' };
    if (classList.contains('gpos50')) return { name: '50% Stain', code: 'gpos50' };
    if (classList.contains('gpos75')) return { name: '75% Stain', code: 'gpos75' };
    if (classList.contains('gpos100')) return { name: 'Dark (gpos100)', code: 'gpos100' };
    if (classList.contains('acen')) return { name: 'Centromere', code: 'acen' };
    if (classList.contains('gvar')) return { name: 'Variable', code: 'gvar' };
    if (classList.contains('stalk')) return { name: 'Stalk', code: 'stalk' };
    return { name: 'Unknown', code: 'unknown' };
}

/**
 * Get color for stain type
 */
function getStainColor(code) {
    var colors = {
        'gneg': 'linear-gradient(135deg, #f8fafc, #e2e8f0)',
        'gpos25': 'linear-gradient(135deg, #cbd5e1, #94a3b8)',
        'gpos50': 'linear-gradient(135deg, #94a3b8, #64748b)',
        'gpos75': 'linear-gradient(135deg, #64748b, #475569)',
        'gpos100': 'linear-gradient(135deg, #334155, #1e293b)',
        'acen': 'linear-gradient(135deg, #f43f5e, #e11d48)',
        'gvar': '#8b5cf6',
        'stalk': '#6366f1',
        'unknown': '#666'
    };
    return colors[code] || colors['unknown'];
}

/**
 * Search functionality
 */
function performSearch(query) {
    if (!query || query.trim() === '') {
        showNotification('Please enter a search term', 'warning');
        return;
    }

    query = query.trim().toLowerCase();
    var allBands = document.querySelectorAll('.band');
    var found = false;
    var matchCount = 0;

    // Reset previous highlights
    allBands.forEach(function(band) {
        band.style.outline = '';
        band.style.filter = '';
    });

    // Search and highlight
    allBands.forEach(function(band) {
        var bandId = band.id.toLowerCase();

        if (bandId.includes(query) || bandId.replace('chr', '').startsWith(query)) {
            // Highlight matching bands
            band.style.outline = '2px solid #b4f651';
            band.style.filter = 'brightness(1.3) drop-shadow(0 0 8px rgba(180, 246, 81, 0.7))';
            matchCount++;

            if (!found) {
                band.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
                showBandInfo(band);
                found = true;
            }

            // Remove highlight after 5 seconds
            setTimeout(function() {
                band.style.outline = '';
                band.style.filter = '';
            }, 5000);
        }
    });

    if (found) {
        showNotification(`Found ${matchCount} matching band${matchCount > 1 ? 's' : ''}`, 'success');
    } else {
        showNotification('No bands found for: ' + query, 'error');
    }
}

/**
 * Show notification toast
 */
function showNotification(message, type) {
    // Remove existing notification
    var existing = document.querySelector('.notification');
    if (existing) existing.remove();

    var colors = {
        success: '#b4f651',
        warning: '#fbbf24',
        error: '#ef4444'
    };

    var notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
        position: fixed;
        bottom: 24px;
        right: 24px;
        background: ${colors[type] || colors.success};
        color: ${type === 'success' ? '#000000' : '#ffffff'};
        padding: 14px 24px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 600;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
        z-index: 9999;
        animation: slideIn 0.2s ease;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Auto remove
    setTimeout(function() {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(function() {
            notification.remove();
        }, 300);
    }, 3000);
}

/**
 * Show error in info panel
 */
function showError(message) {
    var infoContent = document.getElementById('info-content');
    infoContent.innerHTML = `
        <div class="info-placeholder" style="color: #ef4444;">
            <p>${message}</p>
        </div>
    `;
}

// Add animation keyframes
var style = document.createElement('style');
style.textContent = `
    @keyframes bandPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.15); }
        100% { transform: scale(1); }
    }
    @keyframes slideIn {
        from { transform: translateX(100px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// ============================================
// PATIENT VARIANT VISUALIZATION SYSTEM
// ============================================

// Store current patient data
var currentPatient = {
    name: '',
    variants: [],
    file: null
};

// Chromosome sizes in base pairs (GRCh38)
var chromosomeSizes = {
    '1': 248956422, '2': 242193529, '3': 198295559, '4': 190214555,
    '5': 181538259, '6': 170805979, '7': 159345973, '8': 145138636,
    '9': 138394717, '10': 133797422, '11': 135086622, '12': 133275309,
    '13': 114364328, '14': 107043718, '15': 101991189, '16': 90338345,
    '17': 83257441, '18': 80373285, '19': 58617616, '20': 64444167,
    '21': 46709983, '22': 50818468, 'X': 156040895, 'Y': 57227415
};

// Variant colors
var variantColors = {
    'INV': '#fbbf24',  // Amber/yellow for inversions
    'BND': '#f472b6'   // Pink for breakends
};

/**
 * Setup patient upload handlers
 */
function setupPatientHandlers() {
    var fileInput = document.getElementById('file-upload');
    var fileSelectBtn = document.getElementById('file-select-btn');
    var loadBtn = document.getElementById('load-btn');
    var clearBtn = document.getElementById('clear-variants-btn');
    var patientNameInput = document.getElementById('patient-name');

    if (!fileInput || !loadBtn) return;

    // File select button click
    fileSelectBtn.addEventListener('click', function() {
        fileInput.click();
    });

    // File selected
    fileInput.addEventListener('change', function(e) {
        var file = e.target.files[0];
        if (file) {
            currentPatient.file = file;
            document.getElementById('file-name').textContent = file.name;
            updateLoadButton();
        }
    });

    // Patient name input
    patientNameInput.addEventListener('input', function() {
        currentPatient.name = this.value.trim();
        updateLoadButton();
    });

    // Load button
    loadBtn.addEventListener('click', function() {
        if (currentPatient.file && currentPatient.name) {
            loadVariantFile(currentPatient.file);
        }
    });

    // Clear button
    clearBtn.addEventListener('click', function() {
        clearAllVariants();
    });
}

/**
 * Update load button state
 */
function updateLoadButton() {
    var loadBtn = document.getElementById('load-btn');
    loadBtn.disabled = !(currentPatient.file && currentPatient.name);
}

/**
 * Load and parse Excel file
 */
function loadVariantFile(file) {
    var reader = new FileReader();

    reader.onload = function(e) {
        try {
            var data = new Uint8Array(e.target.result);
            var workbook = XLSX.read(data, { type: 'array' });

            // Get first sheet
            var sheetName = workbook.SheetNames[0];
            var sheet = workbook.Sheets[sheetName];

            // Convert to JSON
            var jsonData = XLSX.utils.sheet_to_json(sheet);

            if (jsonData.length === 0) {
                showNotification('No data found in file', 'error');
                return;
            }

            // Parse variants
            currentPatient.variants = parseVariants(jsonData);

            if (currentPatient.variants.length > 0) {
                showPatientInfo();
                drawAllArcs();
                showNotification('Loaded ' + currentPatient.variants.length + ' variants', 'success');
            } else {
                showNotification('No valid variants found', 'warning');
            }

        } catch (error) {
            console.error('Error parsing file:', error);
            showNotification('Error reading file: ' + error.message, 'error');
        }
    };

    reader.readAsArrayBuffer(file);
}

/**
 * Parse variant data from Excel rows
 */
function parseVariants(rows) {
    var variants = [];

    rows.forEach(function(row, index) {
        // Handle different column name formats (case insensitive)
        var svtype = row.svtype || row.SVTYPE || row.SvType || row.type || row.TYPE;
        var chr1 = row.chr1 || row.CHR1 || row.Chr1 || row.chrom1;
        var pos1 = row.pos1 || row.POS1 || row.Pos1 || row.start1;
        var chr2 = row.chr2 || row.CHR2 || row.Chr2 || row.chrom2;
        var pos2 = row.pos2 || row.POS2 || row.Pos2 || row.start2;

        // Clean chromosome names (remove 'chr' prefix if present)
        if (chr1) chr1 = String(chr1).replace(/^chr/i, '');
        if (chr2) chr2 = String(chr2).replace(/^chr/i, '');

        // Validate required fields
        if (svtype && chr1 && pos1 && chr2 && pos2) {
            variants.push({
                id: index,
                svtype: String(svtype).toUpperCase(),
                chr1: chr1,
                pos1: parseInt(pos1),
                chr2: chr2,
                pos2: parseInt(pos2),
                rawData: row  // Keep all original data for tooltip
            });
        }
    });

    return variants;
}

/**
 * Show patient info in UI
 */
function showPatientInfo() {
    var patientInfo = document.getElementById('patient-info');
    var currentPatientSpan = document.getElementById('current-patient');
    var invCount = document.getElementById('inv-count');
    var bndCount = document.getElementById('bnd-count');
    var totalCount = document.getElementById('total-count');

    // Count variants by type
    var invTotal = 0;
    var bndTotal = 0;

    currentPatient.variants.forEach(function(v) {
        if (v.svtype === 'INV') invTotal++;
        else if (v.svtype === 'BND') bndTotal++;
    });

    // Update UI
    currentPatientSpan.textContent = currentPatient.name;
    invCount.textContent = invTotal;
    bndCount.textContent = bndTotal;
    totalCount.textContent = currentPatient.variants.length;

    patientInfo.classList.remove('hidden');
}

/**
 * Get screen position for a genomic coordinate using Ideogram's built-in data
 */
function getScreenPosition(chromosome, position) {
    // First, let's find what chromosome sets actually exist
    var allChromosomeSets = document.querySelectorAll('.chromosome-set');

    // Debug: log all chromosome set IDs on first call
    if (chromosome === '1' && allChromosomeSets.length > 0) {
        console.log('Found', allChromosomeSets.length, 'chromosome sets');
        console.log('First few IDs:',
            Array.from(allChromosomeSets).slice(0, 5).map(function(el) { return el.id; })
        );
    }

    // Try different ID formats
    var chrSet = null;
    var possibleIds = [
        'chr' + chromosome + '-chromosome-set',
        'chr' + chromosome + '-9606-chromosome-set',  // with taxid
        'chr' + chromosome + '_9606-chromosome-set',
        chromosome + '-chromosome-set'
    ];

    for (var i = 0; i < possibleIds.length; i++) {
        chrSet = document.getElementById(possibleIds[i]);
        if (chrSet) break;
    }

    // If still not found, search by partial match
    if (!chrSet) {
        allChromosomeSets.forEach(function(el) {
            if (!chrSet && el.id && el.id.indexOf('chr' + chromosome + '-') === 0) {
                chrSet = el;
            }
        });
    }

    if (!chrSet) {
        console.warn('Chromosome set not found for chr' + chromosome);
        return null;
    }

    // Get all bands within this chromosome set
    var bands = chrSet.querySelectorAll('.band');

    if (bands.length === 0) {
        console.warn('No bands in chromosome set:', chrSetId);
        return null;
    }

    // Debug: log first band info
    if (chromosome === '1') {
        console.log('First band of chr1:', bands[0].id, 'x:', bands[0].getAttribute('x'), 'width:', bands[0].getAttribute('width'));
    }

    // Get transform from the chromosome set
    var transform = chrSet.getAttribute('transform');
    var translateX = 0, translateY = 0;

    if (transform) {
        var match = transform.match(/translate\(([^,\s]+)[\s,]+([^)]+)\)/);
        if (match) {
            translateX = parseFloat(match[1]) || 0;
            translateY = parseFloat(match[2]) || 0;
        }
    }

    // Calculate chromosome bounds from bands
    var minX = Infinity, maxX = -Infinity;
    var bandY = 0, bandHeight = 20;

    bands.forEach(function(band) {
        // Get x from the band - could be 'x' attribute or from 'd' path
        var x = parseFloat(band.getAttribute('x'));
        var w = parseFloat(band.getAttribute('width'));

        // If x/width not found, try getting from bounding box
        if (isNaN(x) || isNaN(w)) {
            try {
                var bbox = band.getBBox();
                x = bbox.x;
                w = bbox.width;
                bandY = bbox.y;
                bandHeight = bbox.height;
            } catch(e) {
                return; // skip this band
            }
        } else {
            bandY = parseFloat(band.getAttribute('y')) || 0;
            bandHeight = parseFloat(band.getAttribute('height')) || 20;
        }

        if (!isNaN(x) && !isNaN(w)) {
            if (x < minX) minX = x;
            if (x + w > maxX) maxX = x + w;
        }
    });

    var chrWidth = maxX - minX;
    var chrSize = chromosomeSizes[chromosome];

    if (!chrSize || chrWidth <= 0 || !isFinite(chrWidth)) {
        console.warn('Invalid chromosome data:', chromosome, 'width:', chrWidth, 'size:', chrSize, 'minX:', minX, 'maxX:', maxX);
        return null;
    }

    var ratio = position / chrSize;
    var x = translateX + minX + (ratio * chrWidth);
    var y = translateY + bandY + (bandHeight / 2);

    return { x: x, y: y };
}

/**
 * Draw all variant arcs
 */
function drawAllArcs() {
    // Remove existing arcs
    var existingArcs = document.getElementById('variant-arcs');
    if (existingArcs) existingArcs.remove();

    // Get the ideogram SVG
    var ideogramSvg = document.querySelector('#ideogram-container svg');
    if (!ideogramSvg) {
        console.error('Ideogram SVG not found');
        return;
    }

    // Debug: Test getting position for chromosome 1
    console.log('Testing position lookup...');
    var testPos1 = getScreenPosition('1', 100000000);
    var testPos2 = getScreenPosition('2', 100000000);
    console.log('Chr1 position:', testPos1);
    console.log('Chr2 position:', testPos2);

    // Create a group for all arcs
    var arcGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arcGroup.id = 'variant-arcs';

    // First, add a test arc to verify SVG drawing works
    if (testPos1 && testPos2) {
        var testPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        var midX = (testPos1.x + testPos2.x) / 2;
        var midY = (testPos1.y + testPos2.y) / 2 - 50;
        testPath.setAttribute('d', 'M ' + testPos1.x + ' ' + testPos1.y + ' Q ' + midX + ' ' + midY + ' ' + testPos2.x + ' ' + testPos2.y);
        testPath.setAttribute('stroke', '#00ff00');
        testPath.setAttribute('stroke-width', '3');
        testPath.setAttribute('fill', 'none');
        testPath.setAttribute('class', 'variant-arc test-arc');
        arcGroup.appendChild(testPath);
        console.log('Added test arc from chr1 to chr2');
    }

    var arcCount = 0;
    var failedCount = 0;

    // Draw each variant
    currentPatient.variants.forEach(function(variant, index) {
        var arc = createArc(variant);
        if (arc) {
            arcGroup.appendChild(arc);
            arcCount++;
            // Log first few successful arcs
            if (arcCount <= 3) {
                var start = getScreenPosition(variant.chr1, variant.pos1);
                var end = getScreenPosition(variant.chr2, variant.pos2);
                console.log('Arc ' + arcCount + ':', variant.chr1 + ':' + variant.pos1, '->', variant.chr2 + ':' + variant.pos2);
                console.log('  Start:', start, 'End:', end);
            }
        } else {
            failedCount++;
            if (failedCount <= 3) {
                console.log('Failed to create arc for:', variant);
            }
        }
    });

    console.log('Drew ' + arcCount + ' arcs, failed: ' + failedCount);

    // Add arcs to the SVG (at the end so they appear on top)
    ideogramSvg.appendChild(arcGroup);

    // Debug: Check if arcs were added
    var addedArcs = document.querySelectorAll('.variant-arc');
    console.log('Arcs in DOM:', addedArcs.length);
}

/**
 * Create an arc path for a variant
 */
function createArc(variant) {
    var start = getScreenPosition(variant.chr1, variant.pos1);
    var end = getScreenPosition(variant.chr2, variant.pos2);

    if (!start || !end) {
        console.warn('Could not get positions for variant:', variant);
        return null;
    }

    // Create the path
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');

    var d;

    if (variant.chr1 === variant.chr2) {
        // Same chromosome (INV) - draw arc above the chromosome
        var midX = (start.x + end.x) / 2;
        var distance = Math.abs(end.x - start.x);
        var curveHeight = Math.max(30, Math.min(distance * 0.4, 100));

        // Arc curves upward (negative Y in SVG)
        var controlY = start.y - curveHeight;

        d = 'M ' + start.x + ' ' + start.y +
            ' Q ' + midX + ' ' + controlY +
            ' ' + end.x + ' ' + end.y;
    } else {
        // Different chromosomes (BND) - draw curved line between them
        var midX = (start.x + end.x) / 2;
        var midY = (start.y + end.y) / 2;

        // For vertical distance, curve outward
        var yDiff = Math.abs(end.y - start.y);
        var xDiff = Math.abs(end.x - start.x);

        // Control points for a smooth S-curve or simple curve
        var controlX1, controlY1, controlX2, controlY2;

        if (yDiff > 50) {
            // Significant vertical distance - use S-curve
            controlX1 = start.x + xDiff * 0.1;
            controlY1 = start.y + (end.y - start.y) * 0.3;
            controlX2 = end.x - xDiff * 0.1;
            controlY2 = start.y + (end.y - start.y) * 0.7;

            d = 'M ' + start.x + ' ' + start.y +
                ' C ' + controlX1 + ' ' + controlY1 +
                ' ' + controlX2 + ' ' + controlY2 +
                ' ' + end.x + ' ' + end.y;
        } else {
            // Small vertical distance - simple curve
            var curveHeight = Math.max(50, xDiff * 0.3);
            var controlY = Math.min(start.y, end.y) - curveHeight;

            d = 'M ' + start.x + ' ' + start.y +
                ' Q ' + midX + ' ' + controlY +
                ' ' + end.x + ' ' + end.y;
        }
    }

    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', variantColors[variant.svtype] || '#ffffff');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-opacity', '0.8');
    path.setAttribute('class', 'variant-arc');
    path.setAttribute('data-variant-id', variant.id);

    // Add interactivity
    path.addEventListener('mouseenter', function(e) {
        showVariantTooltip(e, variant);
        highlightArc(path);
    });

    path.addEventListener('mouseleave', function(e) {
        hideVariantTooltip();
        unhighlightArc(path);
    });

    path.addEventListener('click', function(e) {
        showVariantDetails(variant);
    });

    return path;
}

/**
 * Highlight arc on hover
 */
function highlightArc(path) {
    path.setAttribute('stroke-width', '4');
    path.setAttribute('stroke-opacity', '1');
    path.style.filter = 'drop-shadow(0 0 8px ' + path.getAttribute('stroke') + ')';
}

function unhighlightArc(path) {
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-opacity', '0.7');
    path.style.filter = '';
}

/**
 * Show tooltip with variant details
 */
function showVariantTooltip(event, variant) {
    // Remove existing tooltip
    hideVariantTooltip();

    var tooltip = document.createElement('div');
    tooltip.id = 'variant-tooltip';
    tooltip.className = 'variant-tooltip';

    // Build tooltip content with all data
    var content = '<div class="tooltip-header" style="color: ' + variantColors[variant.svtype] + '">' +
                  variant.svtype + '</div>';
    content += '<div class="tooltip-row"><span>From:</span> chr' + variant.chr1 + ':' + variant.pos1.toLocaleString() + '</div>';
    content += '<div class="tooltip-row"><span>To:</span> chr' + variant.chr2 + ':' + variant.pos2.toLocaleString() + '</div>';

    // Add all other columns from raw data
    Object.keys(variant.rawData).forEach(function(key) {
        var lowerKey = key.toLowerCase();
        if (lowerKey !== 'svtype' && lowerKey !== 'chr1' && lowerKey !== 'pos1' &&
            lowerKey !== 'chr2' && lowerKey !== 'pos2') {
            content += '<div class="tooltip-row"><span>' + key + ':</span> ' + variant.rawData[key] + '</div>';
        }
    });

    tooltip.innerHTML = content;

    // Position tooltip near cursor
    tooltip.style.cssText = `
        position: fixed;
        left: ${event.clientX + 15}px;
        top: ${event.clientY + 15}px;
        background: rgba(10, 10, 10, 0.95);
        border: 1px solid rgba(180, 246, 81, 0.3);
        border-radius: 8px;
        padding: 12px;
        font-size: 12px;
        color: #e2e8f0;
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
    `;

    document.body.appendChild(tooltip);
}

function hideVariantTooltip() {
    var tooltip = document.getElementById('variant-tooltip');
    if (tooltip) tooltip.remove();
}

/**
 * Show variant details in info panel
 */
function showVariantDetails(variant) {
    var infoContent = document.getElementById('info-content');

    var html = '<div class="band-info">';
    html += '<div class="band-info-item">';
    html += '<span class="band-info-label">Variant Type</span>';
    html += '<span class="band-info-value" style="color: ' + variantColors[variant.svtype] + '">' + variant.svtype + '</span>';
    html += '</div>';

    html += '<div class="band-info-item">';
    html += '<span class="band-info-label">Position 1</span>';
    html += '<span class="band-info-value">chr' + variant.chr1 + ':' + variant.pos1.toLocaleString() + '</span>';
    html += '</div>';

    html += '<div class="band-info-item">';
    html += '<span class="band-info-label">Position 2</span>';
    html += '<span class="band-info-value">chr' + variant.chr2 + ':' + variant.pos2.toLocaleString() + '</span>';
    html += '</div>';

    // Add all other data
    Object.keys(variant.rawData).forEach(function(key) {
        var lowerKey = key.toLowerCase();
        if (lowerKey !== 'svtype' && lowerKey !== 'chr1' && lowerKey !== 'pos1' &&
            lowerKey !== 'chr2' && lowerKey !== 'pos2') {
            html += '<div class="band-info-item">';
            html += '<span class="band-info-label">' + key + '</span>';
            html += '<span class="band-info-value">' + variant.rawData[key] + '</span>';
            html += '</div>';
        }
    });

    html += '</div>';
    infoContent.innerHTML = html;
}

/**
 * Clear all variants and reset UI
 */
function clearAllVariants() {
    // Remove arcs
    var arcGroup = document.getElementById('variant-arcs');
    if (arcGroup) arcGroup.remove();

    // Reset patient data
    currentPatient = {
        name: '',
        variants: [],
        file: null
    };

    // Reset UI
    document.getElementById('patient-name').value = '';
    document.getElementById('file-name').textContent = 'Choose Excel file...';
    document.getElementById('file-upload').value = '';
    document.getElementById('patient-info').classList.add('hidden');
    updateLoadButton();

    showNotification('Variants cleared', 'success');
}
