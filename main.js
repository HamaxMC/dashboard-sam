// Variables globales
let allData = [];
let filteredData = [];
let dataTable;
let charts = {};

// Configuración global para todos los gráficos de ApexCharts
const chartTheme = {
    theme: {
        mode: 'dark', // Modo oscuro
    },
    chart: {
        background: 'transparent',
        foreColor: '#ffffff', // Color principal del texto
        fontFamily: 'Inter, Segoe UI, sans-serif',
        toolbar: {
            theme: 'dark'
        }
    },
    colors: [
        '#3b82f6', // Azul primario
        '#6366f1', // Índigo
        '#8b5cf6', // Violeta
        '#06b6d4', // Cian
        '#10b981', // Emerald
        '#f59e0b', // Ámbar
        '#ef4444', // Rojo
        '#ec4899', // Rosa
        '#84cc16', // Lima
        '#f97316'  // Naranja
    ],
    grid: {
        borderColor: 'rgba(148, 163, 184, 0.2)',
        strokeDashArray: 3,
    },
    xaxis: {
        axisBorder: {
            color: 'rgba(148, 163, 184, 0.3)'
        },
        axisTicks: {
            color: 'rgba(148, 163, 184, 0.3)'
        },
        labels: {
            style: {
                colors: '#ffffff', // Textos del eje X blancos
                fontSize: '12px',
                fontWeight: 500
            }
        },
        title: {
            style: {
                color: '#ffffff', // Título del eje X blanco
                fontSize: '14px',
                fontWeight: 600
            }
        }
    },
    yaxis: {
        labels: {
            style: {
                colors: '#ffffff', // Textos del eje Y blancos
                fontSize: '12px',
                fontWeight: 500
            }
        },
        title: {
            style: {
                color: '#ffffff', // Título del eje Y blanco
                fontSize: '14px',
                fontWeight: 600
            }
        }
    },
    title: {
        style: {
            color: '#ffffff', // Título principal blanco
            fontSize: '16px',
            fontWeight: 700
        }
    },
    subtitle: {
        style: {
            color: 'rgba(255, 255, 255, 0.8)', // Subtítulo blanco semi-transparente
            fontSize: '14px'
        }
    },
    legend: {
        labels: {
            colors: '#ffffff', // Textos de la leyenda blancos
            useSeriesColors: false
        },
        markers: {
            strokeColor: '#ffffff'
        }
    },
    tooltip: {
        theme: 'dark',
        style: {
            fontSize: '12px',
            color: '#ffffff'
        }
    },
    dataLabels: {
        style: {
            colors: ['#ffffff'] // Etiquetas de datos blancas
        }
    },
    plotOptions: {
        pie: {
            dataLabels: {
                offset: -5,
                style: {
                    colors: ['#ffffff'] // Textos específicos para gráficos de pie
                }
            }
        },
        donut: {
            dataLabels: {
                style: {
                    colors: ['#ffffff']
                }
            }
        },
        bar: {
            dataLabels: {
                style: {
                    colors: ['#ffffff']
                }
            }
        }
    }
};

document.addEventListener('DOMContentLoaded', function () {
    loadCSVFile();
});

// Cargar archivo CSV con fetch
async function loadCSVFile() {
    const statusDiv = document.getElementById('fileStatus');

    try {
        const response = await fetch("data.csv");
        if (!response.ok) {
            throw new Error("No se pudo cargar el archivo data.csv");
        }

        const csvText = await response.text();

        statusDiv.innerHTML = `
                <div class="alert alert-info">
                    <div class="spinner"></div>
                    Procesando archivo de datos...
                </div>
            `;

        parseCSVData(csvText);
    } catch (error) {
        console.error("Error al cargar el archivo:", error);
        statusDiv.innerHTML = `
                <div class="alert alert-danger">
                    <i class="fas fa-times-circle"></i>
                    No se pudo cargar el archivo <code>data.csv</code>. Verifica que esté en la misma carpeta que el HTML.
                </div>
            `;
    }
}

function parseCSVData(csvText) {
    Papa.parse(csvText, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        transformHeader: function (header) {
            return header.trim()
                .replace(/Ã¡/g, 'á')
                .replace(/Ã©/g, 'é')
                .replace(/Ã­/g, 'í')
                .replace(/Ã³/g, 'ó')
                .replace(/Ãº/g, 'ú')
                .replace(/Ã±/g, 'ñ');
        },
        transform: function (value, header) {
            if (typeof value === 'string') {
                return value.trim()
                    .replace(/Ã¡/g, 'á')
                    .replace(/Ã©/g, 'é')
                    .replace(/Ã­/g, 'í')
                    .replace(/Ã³/g, 'ó')
                    .replace(/Ãº/g, 'ú')
                    .replace(/Ã±/g, 'ñ')
                    .replace(/Ã/g, 'Á');
            }
            return value;
        },
        complete: function (results) {
            if (results.errors.length > 0) {
                console.warn("Advertencias en CSV:", results.errors);
            }

            allData = results.data.filter(row => row.Nombre && row.Nombre.trim() !== '');
            filteredData = [...allData];

            showSuccessMessage(allData.length, "data.csv");
            initializeDashboard();
        },
        error: function (error) {
            throw new Error("Error al parsear CSV: " + error.message);
        }
    });
}

function showSuccessMessage(recordCount, filename = "archivo CSV") {
    const statusDiv = document.getElementById("fileStatus");
    const loadingSection = document.getElementById("loadingSection");

    statusDiv.innerHTML = `
            <div class="alert alert-success">
                <i class="fas fa-check-circle"></i>
                ¡${filename} procesado exitosamente! Se cargaron ${recordCount.toLocaleString()} registros.
            </div>
        `;

    setTimeout(() => {
        loadingSection.style.display = "none";
    }, 2000);
}

// Inicializar dashboard
function initializeDashboard() {
    // Mostrar secciones
    document.getElementById('filtersSection').style.display = 'block';
    document.getElementById('mainContent').style.display = 'block';

    // Inicializar componentes
    initializeFilters();
    updateKPIs();
    initializeCharts();
    initializeTable();
}

// Inicializar filtros
function initializeFilters() {
    // Ciudades únicas
    const cities = [...new Set(allData.map(item => item.Ciudad))].sort();
    populateSelect('cityFilter', cities);

    // Grupos de edad únicos
    const ageGroups = [...new Set(allData.map(item => item['Grupo edad']))].sort();
    populateSelect('ageGroupFilter', ageGroups);

    // Categorías únicas
    const categories = [...new Set(allData.map(item => item.Categoría))].sort();
    populateSelect('categoryFilter', categories);

    // Canales de compra únicos
    const channels = [...new Set(allData.map(item => item['Canal de Compra']))].sort();
    populateSelect('channelFilter', channels);

    // Event listeners
    document.getElementById('cityFilter').addEventListener('change', applyFilters);
    document.getElementById('ageGroupFilter').addEventListener('change', applyFilters);
    document.getElementById('categoryFilter').addEventListener('change', applyFilters);
    document.getElementById('channelFilter').addEventListener('change', applyFilters);
}

// Llenar select con opciones
function populateSelect(selectId, options) {
    const select = document.getElementById(selectId);
    // Limpiar opciones existentes (excepto la primera)
    while (select.children.length > 1) {
        select.removeChild(select.lastChild);
    }

    options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option;
        optionElement.textContent = option;
        select.appendChild(optionElement);
    });
}

// Aplicar filtros
function applyFilters() {
    const cityFilter = document.getElementById('cityFilter').value;
    const ageGroupFilter = document.getElementById('ageGroupFilter').value;
    const categoryFilter = document.getElementById('categoryFilter').value;
    const channelFilter = document.getElementById('channelFilter').value;

    filteredData = allData.filter(item => {
        return (!cityFilter || item.Ciudad === cityFilter) &&
            (!ageGroupFilter || item['Grupo edad'] === ageGroupFilter) &&
            (!categoryFilter || item.Categoría === categoryFilter) &&
            (!channelFilter || item['Canal de Compra'] === channelFilter);
    });

    updateKPIs();
    updateCharts();
    updateTable();
}

// Limpiar filtros
function clearFilters() {
    document.getElementById('cityFilter').value = '';
    document.getElementById('ageGroupFilter').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('channelFilter').value = '';

    filteredData = [...allData];
    updateKPIs();
    updateCharts();
    updateTable();
}

// Actualizar KPIs
function updateKPIs() {
    const data = filteredData;

    // Total de clientes
    document.getElementById('totalClients').textContent = data.length.toLocaleString();

    // Gasto promedio
    const gastos = data
        .map(item => {
            let val = item['Gasto Promedio'];
            if (!val) return NaN;
            return parseFloat(val.toString().replace(/[\$\.]/g, '')); // quitar $ y .
        })
        .filter(v => !isNaN(v));

    const avgSpending = gastos.length > 0
        ? gastos.reduce((sum, v) => sum + v, 0) / gastos.length
        : 0;

    document.getElementById('avgSpending').textContent = '$' + Math.round(avgSpending).toLocaleString();

    // Calificación promedio de servicio
    const avgServiceRating = data.length > 0 
    ? data.reduce((sum, item) => sum + (item['Calificación Servicio'] || 0), 0) / data.length
    : 0;
    document.getElementById('avgServiceRating').textContent = avgServiceRating.toFixed(1);

    // Calificación promedio de producto
    const avgProductRating = data.reduce((sum, item) => sum + (item['Calificación Producto'] || 0), 0) / data.length;
    document.getElementById('avgProductRating').textContent = avgProductRating.toFixed(1);
}

// Inicializar gráficos
function initializeCharts() {
    createGenderChart();
    createAgeGroupChart();
    createCategoriesChart();
    createChannelChart();
    createFrequencyChart();
    createCitiesChart();
}

// Actualizar todos los gráficos
function updateCharts() {
    Object.values(charts).forEach(chart => {
        if (chart && chart.destroy) {
            chart.destroy();
        }
    });
    charts = {};
    initializeCharts();
}

// Función helper para contar ocurrencias
function countOccurrences(data, field) {
    return data.reduce((acc, item) => {
        const value = item[field];
        acc[value] = (acc[value] || 0) + 1;
        return acc;
    }, {});
}

// Gráfico de género
function createGenderChart() {
    const genderData = countOccurrences(filteredData, 'Sexo');

    const options = {
        series: Object.values(genderData),
        chart: {
            ...chartTheme.chart,
            type: 'pie',
            height: 300
        },
        labels: Object.keys(genderData),
        colors: ['#3b82f6', '#ef4444'],
        legend: {
            position: 'bottom'
        },
        responsive: [{
            breakpoint: 480,
            options: {
                chart: { width: 300 },
                legend: { position: 'bottom' }
            }
        }]
    };

    charts.genderChart = new ApexCharts(document.querySelector("#genderChart"), options);
    charts.genderChart.render();
}

// Gráfico de grupos de edad
function createAgeGroupChart() {
    const ageData = countOccurrences(filteredData, 'Grupo edad');

    const options = {
        series: [{
            data: Object.values(ageData)
        }],
        chart: {
            ...chartTheme.chart,
            type: 'bar',
            height: 300
        },
        xaxis: {
            categories: Object.keys(ageData)
        },
        colors: ['#10b981'],
        plotOptions: {
            bar: {
                borderRadius: 8,
                horizontal: false
            }
        }
    };

    charts.ageGroupChart = new ApexCharts(document.querySelector("#ageGroupChart"), options);
    charts.ageGroupChart.render();
}

// Gráfico de categorías
function createCategoriesChart() {
    const categoryData = countOccurrences(filteredData, 'Categoría');
    const sortedCategories = Object.entries(categoryData).sort((a, b) => b[1] - a[1]).slice(0, 10);

    const options = {
        series: [{
            data: sortedCategories.map(item => item[1])
        }],
        chart: {
            ...chartTheme.chart,
            type: 'bar',
            height: 300
        },
        xaxis: {
            categories: sortedCategories.map(item => item[0])
        },
        colors: ['#f59e0b'],
        plotOptions: {
            bar: {
                borderRadius: 8,
                horizontal: true
            }
        }
    };

    charts.categoriesChart = new ApexCharts(document.querySelector("#categoriesChart"), options);
    charts.categoriesChart.render();
}

// Gráfico de canales
function createChannelChart() {
    const channelData = countOccurrences(filteredData, 'Canal de Compra');

    const options = {
        series: Object.values(channelData),
        chart: {
            ...chartTheme.chart,
            type: 'donut',
            height: 300
        },
        labels: Object.keys(channelData),
        colors: ['#8b5cf6', '#06b6d4', '#ef4444'],
        legend: {
            position: 'bottom'
        }
    };

    charts.channelChart = new ApexCharts(document.querySelector("#channelChart"), options);
    charts.channelChart.render();
}

// Gráfico de frecuencia
function createFrequencyChart() {
    const frequencyData = countOccurrences(filteredData, 'Frecuencia de Compra');

    const options = {
        series: Object.values(frequencyData),
        chart: {
            ...chartTheme.chart,
            type: 'pie',
            height: 300
        },
        labels: Object.keys(frequencyData),
        colors: ['#ef4444', '#f59e0b', '#10b981'],
        legend: {
            position: 'bottom'
        }
    };

    charts.frequencyChart = new ApexCharts(document.querySelector("#frequencyChart"), options);
    charts.frequencyChart.render();
}

// Gráfico de ciudades
function createCitiesChart() {
    const cityData = countOccurrences(filteredData, 'Ciudad');
    const sortedCities = Object.entries(cityData).sort((a, b) => b[1] - a[1]).slice(0, 8);

    const options = {
        series: [{
            data: sortedCities.map(item => item[1])
        }],
        chart: {
            ...chartTheme.chart,
            type: 'bar',
            height: 300
        },
        xaxis: {
            categories: sortedCities.map(item => item[0])
        },
        colors: ['#6366f1'],
        plotOptions: {
            bar: {
                borderRadius: 8,
                horizontal: false
            }
        }
    };

    charts.citiesChart = new ApexCharts(document.querySelector("#citiesChart"), options);
    charts.citiesChart.render();
}

// Inicializar tabla
function initializeTable() {
    updateTable();

    if ($.fn.DataTable.isDataTable('#clientsTable')) {
        $('#clientsTable').DataTable().destroy();
    }

    dataTable = $('#clientsTable').DataTable({
        responsive: true,
        pageLength: 10,
        order: [[0, 'asc']],
        language: {
            url: '//cdn.datatables.net/plug-ins/1.10.21/i18n/Spanish.json'
        },
        columnDefs: [
            {
                targets: [7, 8], // Columnas de calificación
                render: function (data, type, row) {
                    if (type === 'display') {
                        const rating = parseInt(data);
                        let badgeClass = 'rating-poor';
                        if (rating >= 4) badgeClass = 'rating-excellent';
                        else if (rating >= 3) badgeClass = 'rating-good';
                        else if (rating >= 2) badgeClass = 'rating-average';

                        return `<span class="rating-badge ${badgeClass}">${rating}/5</span>`;
                    }
                    return data;
                }
            }
        ]
    });
}

// Actualizar tabla
function updateTable() {
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = '';

    filteredData.slice(0, 1000).forEach(item => { // Mostrar máximo 1000 registros
        const row = document.createElement('tr');
        row.innerHTML = `
                    <td>${item.Nombre || ''}</td>
                    <td>${item.Edad || ''}</td>
                    <td>${item.Ciudad || ''}</td>
                    <td>${item.Producto || ''}</td>
                    <td>${item.Categoría || ''}</td>
                    <td>${item['Precio Producto'] || ''}</td>
                    <td>${item['Canal de Compra'] || ''}</td>
                    <td>${item['Calificación Servicio'] || ''}</td>
                    <td>${item['Calificación Producto'] || ''}</td>
                `;
        tableBody.appendChild(row);
    });

    // Reinicializar DataTable si ya existe
    if (dataTable) {
        dataTable.destroy();
        dataTable = $('#clientsTable').DataTable({
            responsive: true,
            pageLength: 10,
            order: [[0, 'asc']],
            language: {
                url: '//cdn.datatables.net/plug-ins/1.10.21/i18n/Spanish.json'
            },
            columnDefs: [
                {
                    targets: [7, 8],
                    render: function (data, type, row) {
                        if (type === 'display') {
                            const rating = parseInt(data);
                            let badgeClass = 'rating-poor';
                            if (rating >= 4) badgeClass = 'rating-excellent';
                            else if (rating >= 3) badgeClass = 'rating-good';
                            else if (rating >= 2) badgeClass = 'rating-average';

                            return `<span class="rating-badge ${badgeClass}">${rating}/5</span>`;
                        }
                        return data;
                    }
                }
            ]
        });
    }
}