// 全局变量
let currentSection = 'stars-3d';
let twinkleInterval = null;
let sineInterval = null;
let starsData = null;
let wireframeData = null;
let surfaceData = null;
let twinkleData = null;
let sineData = null;
let mapData = null;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 确保Plotly已加载
    if (typeof Plotly === 'undefined') {
        console.error('Plotly.js未加载，请检查网络连接');
        return;
    }
    
    initializeEventListeners();
    initializeCharts();
    
    // 延迟显示第一个图表，确保所有元素都已渲染
    setTimeout(() => {
        const firstSection = document.getElementById('stars-3d');
        const firstBtn = document.querySelector('.nav-btn[onclick*="stars-3d"]');
        if (firstSection && firstBtn) {
            showSection('stars-3d', firstBtn);
        }
    }, 100);
});

// 初始化事件监听器
function initializeEventListeners() {
    // 星星数量滑块
    document.getElementById('starCount').addEventListener('input', function(e) {
        document.getElementById('starCountValue').textContent = e.target.value;
        generateStars3D(e.target.value);
    });
    
    // 星星大小滑块
    document.getElementById('starSize').addEventListener('input', function(e) {
        document.getElementById('starSizeValue').textContent = e.target.value;
        updateStarSize(e.target.value);
    });
    
    // 闪烁星星大小滑块
    document.getElementById('twinkleStarSize').addEventListener('input', function(e) {
        document.getElementById('twinkleStarSizeValue').textContent = e.target.value;
        updateTwinkleStarSize(e.target.value);
    });
    
    // 网格密度滑块
    document.getElementById('gridDensity').addEventListener('input', function(e) {
        document.getElementById('gridDensityValue').textContent = e.target.value;
        document.getElementById('gridDensityDisplay').textContent = e.target.value + '×' + e.target.value;
        generateWireframeSurface(parseInt(e.target.value));
    });
    
    // 闪烁速度滑块
    document.getElementById('twinkleSpeed').addEventListener('input', function(e) {
        document.getElementById('twinkleSpeedValue').textContent = e.target.value + 'ms';
        document.getElementById('twinkleSpeedDisplay').textContent = e.target.value + 'ms';
        if (twinkleInterval) {
            clearInterval(twinkleInterval);
            startTwinkleAnimation(parseInt(e.target.value));
        }
    });
    
    // 正弦波速度滑块
    document.getElementById('sineSpeed').addEventListener('input', function(e) {
        document.getElementById('sineSpeedValue').textContent = e.target.value;
    });
    
    // 城市数量滑块
    document.getElementById('cityCount').addEventListener('input', function(e) {
        document.getElementById('cityCountValue').textContent = e.target.value;
        document.getElementById('cityCountDisplay').textContent = e.target.value;
        loadPopulationData(parseInt(e.target.value));
    });
}

// 初始化所有图表
function initializeCharts() {
    generateStars3D(30);
    generateWireframeSurface(25);
    generateTwinklingStars();
    generateSineAnimation();
    loadPopulationData(500);
}

// 显示指定部分
function showSection(sectionId, buttonElement) {
    // 隐藏所有部分
    document.querySelectorAll('.visualization-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // 显示指定部分
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // 更新导航按钮状态
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 使用传入的按钮元素或通过sectionId查找对应的按钮
    let targetBtn = buttonElement;
    if (!targetBtn) {
        targetBtn = document.querySelector(`.nav-btn[onclick*="${sectionId}"]`);
    }
    if (targetBtn) {
        targetBtn.classList.add('active');
    }
    
    currentSection = sectionId;
    
    // 触发相应的窗口调整事件
    setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
    }, 100);
}

// ==================== 3D散点图 - 三维空间的星星 ====================
function generateStars3D(count = 30) {
    // 获取星星大小设置
    const starSize = parseInt(document.getElementById('starSize').value) || 8;
    
    // 生成随机星星数据
    const x = [];
    const y = [];
    const z = [];
    const colors = [];
    
    for (let i = 0; i < count; i++) {
        x.push(Math.floor(Math.random() * 40));
        y.push(Math.floor(Math.random() * 40));
        const zVal = Math.floor(Math.random() * 40);
        z.push(zVal);
        
        // 根据z值设置颜色
        if (zVal <= 10) {
            colors.push('yellow');
        } else if (zVal < 20) {
            colors.push('#C71585');
        } else {
            colors.push('#008B8B');
        }
    }
    
    // 计算统计信息
    const yellowCount = colors.filter(c => c === 'yellow').length;
    const pinkCount = colors.filter(c => c === '#C71585').length;
    const cyanCount = colors.filter(c => c === '#008B8B').length;
    
    // 更新统计信息
    document.getElementById('totalStars').textContent = count;
    document.getElementById('yellowStars').textContent = yellowCount;
    document.getElementById('pinkStars').textContent = pinkCount;
    document.getElementById('cyanStars').textContent = cyanCount;
    
    // 创建Plotly散点图，使用圆形标记
    const trace = {
        x: x,
        y: y,
        z: z,
        mode: 'markers',
        marker: {
            size: starSize,
            color: colors,
            symbol: 'circle',  // 使用圆形标记
            line: {
                color: 'black',
                width: 1
            }
        },
        type: 'scatter3d',
        text: z.map(zVal => `高度: ${zVal}`),
        hovertemplate: '<b>星星信息</b><br>' +
                      'X: %{x}<br>' +
                      'Y: %{y}<br>' +
                      'Z: %{z}<br>' +
                      '%{text}<extra></extra>'
    };
    
    const layout = {
        title: '',
        scene: {
            xaxis: { title: 'X轴' },
            yaxis: { title: 'Y轴' },
            zaxis: { title: 'Z轴' },
            camera: {
                eye: { x: 1.5, y: 1.5, z: 1.5 }
            }
        },
        margin: { l: 0, r: 0, t: 0, b: 0 },
        showlegend: false
    };
    
    const config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d', 'resetScale2d']
    };
    
    Plotly.newPlot('stars-3d-chart', [trace], layout, config);
    starsData = { x, y, z, colors };
}

// 更新星星大小
function updateStarSize(size) {
    if (starsData) {
        const update = {
            'marker.size': size
        };
        Plotly.restyle('stars-3d-chart', update, [0]);
    }
}

// 更新闪烁星星大小
function updateTwinkleStarSize(size) {
    if (twinkleData) {
        const update = {
            'marker.size': size
        };
        Plotly.restyle('twinkling-stars-chart', update, [0]);
    }
}

// 重新生成星星
function regenerateStars() {
    const count = document.getElementById('starCount').value;
    generateStars3D(count);
}

// 旋转视角
function rotateStars() {
    const camera = {
        eye: { 
            x: 1.5 + Math.random() * 2 - 1, 
            y: 1.5 + Math.random() * 2 - 1, 
            z: 1.5 + Math.random() * 2 - 1 
        }
    };
    
    Plotly.relayout('stars-3d-chart', {
        'scene.camera': camera
    });
}

// ==================== 3D线框图与曲面图 ====================
function generateWireframeSurface(density = 25) {
    // 生成网格数据（矩阵格式）
    const xValues = [];
    const yValues = [];
    const zMatrix = [];
    
    for (let i = 0; i < density; i++) {
        xValues.push(i - density/2);
        yValues.push(i - density/2);
    }
    
    for (let i = 0; i < density; i++) {
        const row = [];
        for (let j = 0; j < density; j++) {
            const r = Math.sqrt(Math.pow(i - density/2, 2) + Math.pow(j - density/2, 2));
            row.push(Math.sin(r * 0.3));
        }
        zMatrix.push(row);
    }
    
    // 存储原始数据用于切换
    wireframeData = { 
        x: xValues, 
        y: yValues, 
        z: zMatrix, 
        density,
        currentMode: 'surface'
    };
    
    // 创建初始曲面图
    createSurface();
}

function createSurface() {
    const surfaceTrace = {
        z: wireframeData.z,
        x: wireframeData.x,
        y: wireframeData.y,
        type: 'surface',
        colorscale: 'Viridis',
        showscale: true,
        contours: {
            z: {
                show: true,
                usecolormap: true,
                highlightcolor: "#42f462",
                project: { z: true }
            }
        }
    };
    
    const layout = {
        title: '',
        scene: {
            xaxis: { title: 'X轴' },
            yaxis: { title: 'Y轴' },
            zaxis: { title: 'Z轴' },
            camera: {
                eye: { x: 1.2, y: 1.2, z: 1.2 }
            }
        },
        margin: { l: 0, r: 0, t: 0, b: 0 },
        showlegend: false
    };
    
    const config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('wireframe-surface-chart', [surfaceTrace], layout, config);
}

// 切换到线框图
function switchToWireframe() {
    if (!wireframeData) return;
    
    // 创建多个线迹来模拟线框
    const traces = [];
    
    // 添加X方向的线
    for (let i = 0; i < wireframeData.z.length; i++) {
        const xLine = [];
        const yLine = [];
        const zLine = [];
        
        for (let j = 0; j < wireframeData.z[i].length; j++) {
            xLine.push(wireframeData.x[j]);
            yLine.push(wireframeData.y[i]);
            zLine.push(wireframeData.z[i][j]);
        }
        
        traces.push({
            x: xLine,
            y: yLine,
            z: zLine,
            type: 'scatter3d',
            mode: 'lines',
            line: {
                color: 'blue',
                width: 2
            },
            showlegend: false
        });
    }
    
    // 添加Y方向的线
    for (let j = 0; j < wireframeData.z[0].length; j++) {
        const xLine = [];
        const yLine = [];
        const zLine = [];
        
        for (let i = 0; i < wireframeData.z.length; i++) {
            xLine.push(wireframeData.x[i]);
            yLine.push(wireframeData.y[j]);
            zLine.push(wireframeData.z[i][j]);
        }
        
        traces.push({
            x: xLine,
            y: yLine,
            z: zLine,
            type: 'scatter3d',
            mode: 'lines',
            line: {
                color: 'red',
                width: 2
            },
            showlegend: false
        });
    }
    
    const layout = {
        title: '',
        scene: {
            xaxis: { title: 'X轴' },
            yaxis: { title: 'Y轴' },
            zaxis: { title: 'Z轴' },
            camera: {
                eye: { x: 1.2, y: 1.2, z: 1.2 }
            }
        },
        margin: { l: 0, r: 0, t: 0, b: 0 },
        showlegend: false
    };
    
    const config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.react('wireframe-surface-chart', traces, layout, config);
    wireframeData.currentMode = 'wireframe';
}

// 切换到曲面图
function switchToSurface() {
    if (!wireframeData) return;
    
    const surfaceTrace = {
        z: wireframeData.z,
        x: wireframeData.x,
        y: wireframeData.y,
        type: 'surface',
        colorscale: 'Viridis',
        showscale: true,
        contours: {
            z: {
                show: true,
                usecolormap: true,
                highlightcolor: "#42f462",
                project: { z: true }
            }
        },
        lighting: {
            ambient: 0.8,
            diffuse: 0.2,
            specular: 0.1
        }
    };
    
    const layout = {
        title: '',
        scene: {
            xaxis: { title: 'X轴' },
            yaxis: { title: 'Y轴' },
            zaxis: { title: 'Z轴' },
            camera: {
                eye: { x: 1.2, y: 1.2, z: 1.2 }
            }
        },
        margin: { l: 0, r: 0, t: 0, b: 0 },
        showlegend: false
    };
    
    const config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.react('wireframe-surface-chart', [surfaceTrace], layout, config);
    wireframeData.currentMode = 'surface';
}

// 显示两者
function switchToBoth() {
    if (!wireframeData) return;
    
    // 创建表面+线框组合
    const traces = [];
    
    // 添加表面
    const surfaceTrace = {
        z: wireframeData.z,
        x: wireframeData.x,
        y: wireframeData.y,
        type: 'surface',
        colorscale: 'Viridis',
        showscale: true,
        opacity: 0.8,
        name: 'surface'
    };
    traces.push(surfaceTrace);
    
    // 添加X方向的线
    for (let i = 0; i < wireframeData.z.length; i += 2) {  // 减少线条密度
        const xLine = [];
        const yLine = [];
        const zLine = [];
        
        for (let j = 0; j < wireframeData.z[i].length; j++) {
            xLine.push(wireframeData.x[j]);
            yLine.push(wireframeData.y[i]);
            zLine.push(wireframeData.z[i][j]);
        }
        
        traces.push({
            x: xLine,
            y: yLine,
            z: zLine,
            type: 'scatter3d',
            mode: 'lines',
            line: {
                color: 'black',
                width: 1
            },
            showlegend: false,
            name: `x_line_${i}`
        });
    }
    
    // 添加Y方向的线
    for (let j = 0; j < wireframeData.z[0].length; j += 2) {
        const xLine = [];
        const yLine = [];
        const zLine = [];
        
        for (let i = 0; i < wireframeData.z.length; i++) {
            xLine.push(wireframeData.x[i]);
            yLine.push(wireframeData.y[j]);
            zLine.push(wireframeData.z[i][j]);
        }
        
        traces.push({
            x: xLine,
            y: yLine,
            z: zLine,
            type: 'scatter3d',
            mode: 'lines',
            line: {
                color: 'black',
                width: 1
            },
            showlegend: false,
            name: `y_line_${j}`
        });
    }
    
    const layout = {
        title: '',
        scene: {
            xaxis: { title: 'X轴' },
            yaxis: { title: 'Y轴' },
            zaxis: { title: 'Z轴' },
            camera: {
                eye: { x: 1.2, y: 1.2, z: 1.2 }
            }
        },
        margin: { l: 0, r: 0, t: 0, b: 0 },
        showlegend: false
    };
    
    const config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.react('wireframe-surface-chart', traces, layout, config);
    wireframeData.currentMode = 'both';
}

// ==================== 闪烁的星星动画 ====================
function generateTwinklingStars() {
    // 获取闪烁星星大小设置
    const starSize = parseInt(document.getElementById('twinkleStarSize').value) || 6;
    
    // 固定的星星位置（与原代码一致）
    const xx = [13, 5, 25, 13, 9, 19, 3, 39, 13, 27];
    const yy = [4, 38, 16, 26, 7, 19, 28, 10, 17, 18];
    const zz = [7, 19, 6, 12, 25, 19, 23, 25, 10, 15];
    
    const trace = {
        x: xx,
        y: yy,
        z: zz,
        mode: 'markers',
        marker: {
            size: starSize,
            color: '#C71585',
            symbol: 'circle',  // 使用圆形标记
            line: {
                color: 'black',
                width: 1
            }
        },
        type: 'scatter3d'
    };
    
    const layout = {
        title: '',
        scene: {
            xaxis: { title: 'X轴' },
            yaxis: { title: 'Y轴' },
            zaxis: { title: 'Z轴' },
            camera: {
                eye: { x: 1.5, y: 1.5, z: 1.5 }
            }
        },
        margin: { l: 0, r: 0, t: 0, b: 0 },
        showlegend: false
    };
    
    const config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('twinkling-stars-chart', [trace], layout, config);
    twinkleData = { xx, yy, zz };
}

// 开始闪烁动画
function startTwinkleAnimation(speed = 1000) {
    let isPink = true;
    
    twinkleInterval = setInterval(() => {
        const color = isPink ? '#C71585' : 'white';
        const starSize = parseInt(document.getElementById('twinkleStarSize').value) || 6;
        
        const update = {
            marker: {
                color: [color, color, color, color, color, color, color, color, color, color],
                size: starSize,
                symbol: 'circle',
                line: {
                    color: 'black',
                    width: 1
                }
            }
        };
        
        Plotly.restyle('twinkling-stars-chart', update, [0]);
        isPink = !isPink;
    }, speed);
}

// 切换闪烁动画
function toggleTwinkle() {
    const btn = document.getElementById('twinklePlay');
    
    if (twinkleInterval) {
        clearInterval(twinkleInterval);
        twinkleInterval = null;
        btn.textContent = '开始闪烁';
        btn.classList.remove('danger');
    } else {
        const speed = parseInt(document.getElementById('twinkleSpeed').value);
        startTwinkleAnimation(speed);
        btn.textContent = '停止闪烁';
        btn.classList.add('danger');
    }
}

// 重置闪烁动画
function resetTwinkle() {
    if (twinkleInterval) {
        clearInterval(twinkleInterval);
        twinkleInterval = null;
        document.getElementById('twinklePlay').textContent = '开始闪烁';
        document.getElementById('twinklePlay').classList.remove('danger');
    }
    
    generateTwinklingStars();
}

// ==================== 正弦波动画 ====================
function generateSineAnimation() {
    const x = [];
    for (let i = 0; i < 200; i++) {
        x.push(i * 0.1);
    }
    
    const y = x.map(val => Math.sin(val));
    
    const trace = {
        x: x,
        y: y,
        type: 'scatter',
        mode: 'lines',
        line: {
            color: 'blue',
            width: 3
        }
    };
    
    const layout = {
        title: '',
        xaxis: { title: 'X轴' },
        yaxis: { title: 'Y轴', range: [-1.5, 1.5] },
        margin: { l: 50, r: 50, t: 50, b: 50 },
        showlegend: false
    };
    
    const config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('sine-animation-chart', [trace], layout, config);
    sineData = { x, phase: 0 };
}

// 开始正弦波动画
function startSineAnimation() {
    sineInterval = setInterval(() => {
        const speed = parseInt(document.getElementById('sineSpeed').value) / 1000;
        sineData.phase += 0.1 * speed;
        
        const y = sineData.x.map(val => Math.sin(val + sineData.phase));
        
        const update = {
            y: [y]
        };
        
        Plotly.restyle('sine-animation-chart', update, [0]);
    }, 50);
}

// 切换正弦波动画
function toggleSine() {
    const btn = document.getElementById('sinePlay');
    
    if (sineInterval) {
        clearInterval(sineInterval);
        sineInterval = null;
        btn.textContent = '开始动画';
        btn.classList.remove('danger');
    } else {
        startSineAnimation();
        btn.textContent = '停止动画';
        btn.classList.add('danger');
    }
}

// 重置正弦波动画
function resetSine() {
    if (sineInterval) {
        clearInterval(sineInterval);
        sineInterval = null;
        document.getElementById('sinePlay').textContent = '开始动画';
        document.getElementById('sinePlay').classList.remove('danger');
    }
    
    sineData.phase = 0;
    generateSineAnimation();
}

// ==================== 人口分布地图 ====================
function loadPopulationData(count = 500) {
    // 模拟美国城市数据
    const cities = [];
    for (let i = 0; i < count; i++) {
        cities.push({
            lat: 23.41 + Math.random() * (45.44 - 23.41),
            lon: -118.67 + Math.random() * (-64.52 - (-118.67)),
            pop: Math.floor(Math.random() * 1000000) + 10000
        });
    }
    
    const lat = cities.map(city => city.lat);
    const lon = cities.map(city => city.lon);
    const pop = cities.map(city => city.pop);
    const size = pop.map(p => (p / Math.max(...pop)) * 50);
    
    const trace = {
        type: 'scattergeo',
        locationmode: 'USA-states',
        lat: lat,
        lon: lon,
        text: cities.map((city, i) => `城市 ${i+1}<br>人口: ${city.pop.toLocaleString()}`),
        mode: 'markers',
        marker: {
            size: size,
            color: pop,
            colorscale: 'Viridis',
            showscale: true,
            colorbar: {
                title: '人口数量',
                thickness: 20
            },
            line: {
                color: 'black',
                width: 0.5
            }
        }
    };
    
    const layout = {
        title: '',
        geo: {
            scope: 'usa',
            projection: {
                type: 'albers usa'
            },
            showland: true,
            landcolor: 'rgb(217, 217, 217)',
            subunitwidth: 1,
            countrywidth: 1,
            subunitcolor: 'rgb(255,255,255)',
            countrycolor: 'rgb(255,255,255)',
            bgcolor: 'rgba(0,0,0,0)'
        },
        margin: { l: 0, r: 0, t: 0, b: 0 }
    };
    
    const config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('population-map-chart', [trace], layout, config);
    mapData = { cities, count };
}

// 切换地图样式
let currentMapType = 'standard';
function toggleMapType() {
    if (currentMapType === 'standard') {
        const layout = {
            'geo.projection.type': 'conic equal area',
            'geo.showland': true,
            'geo.landcolor': 'rgb(243, 243, 243)',
            'geo.oceancolor': 'rgb(222, 235, 247)',
            'geo.showlakes': true,
            'geo.lakecolor': 'rgb(222, 235, 247)'
        };
        Plotly.relayout('population-map-chart', layout);
        currentMapType = 'alternative';
        document.getElementById('mapTypeDisplay').textContent = '等积圆锥';
    } else {
        const layout = {
            'geo.projection.type': 'albers usa',
            'geo.landcolor': 'rgb(217, 217, 217)',
            'geo.oceancolor': 'white',
            'geo.showlakes': false
        };
        Plotly.relayout('population-map-chart', layout);
        currentMapType = 'standard';
        document.getElementById('mapTypeDisplay').textContent = '标准';
    }
}

// 窗口大小改变时重新调整图表
window.addEventListener('resize', function() {
    const activeChart = document.querySelector('.visualization-section.active .chart-wrapper');
    if (activeChart) {
        const chartId = activeChart.id;
        Plotly.Plots.resize(chartId);
    }
});

// 添加键盘快捷键支持
document.addEventListener('keydown', function(e) {
    switch(e.key) {
        case '1':
            document.querySelector('.nav-btn:nth-child(1)').click();
            break;
        case '2':
            document.querySelector('.nav-btn:nth-child(2)').click();
            break;
        case '3':
            document.querySelector('.nav-btn:nth-child(3)').click();
            break;
        case '4':
            document.querySelector('.nav-btn:nth-child(4)').click();
            break;
        case '5':
            document.querySelector('.nav-btn:nth-child(5)').click();
            break;
        case ' ':
            e.preventDefault();
            // 根据当前部分控制动画
            if (currentSection === 'twinkling-stars') {
                toggleTwinkle();
            } else if (currentSection === 'sine-animation') {
                toggleSine();
            }
            break;
    }
});

// 添加全屏功能
function toggleFullscreen(chartId) {
    const chartElement = document.getElementById(chartId);
    if (!document.fullscreenElement) {
        chartElement.requestFullscreen().catch(err => {
            console.log(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
}