// Listen for changes to the slider input
document.getElementById('year-slider').addEventListener('input', function() {
    var selectedYear = this.value;
    document.getElementById('current-year').textContent = selectedYear;
    createPyramidChart(selectedYear);
});

function createPyramidChart(year) {
    var existingSvg = d3.select("#chart svg");
    if (!existingSvg.empty()) {
        existingSvg.remove();
    }
    var datapath = "resources/datasetq3.csv";

    d3.csv(datapath).then(function(data) {
        // Filter data for the selected year
        var yearData = data.filter(function(d) {
            return d.Type !== "Total" && d.Gender !== "Total";
        }).map(function(d) {
            return {
                type: d.Type,
                gender: d.Gender,
                value: +d[year]
            };
        });

        // Nest the data by gender
        var nestedData = d3.group(yearData, d => d.gender);

        console.log(nestedData);

        console.log(nestedData.keys())

        // Create a color scale
        var color = d3.scaleOrdinal()
            .domain(nestedData.keys())
            .range(['pink', 'blue']);

        // Set up the SVG and margins
        var margin = { top: 20, right: 30, bottom: 50, left: 30, middle: 300 };
        var width = 700;
        var height = 500;

        var svg = d3.select("#chart")
            .append("svg")
            .attr("width", width + margin.left + margin.right + margin.middle)
            .attr("height", height + margin.top + margin.bottom)
            .append("g")
            .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

        // Create scales
        var xMale = d3.scaleLinear()
            .domain([0, d3.max(yearData, function(d) { return d.value; })])
            .nice()
            .range([width / 2, 0]);

        var xFemale = d3.scaleLinear()
            .domain([0, d3.max(yearData, function(d) { return d.value; })])
            .nice()
            .range([0, width / 2]);

        var y = d3.scaleBand()
            .domain(yearData.map(function(d) { return d.type; }))
            .range([height, 0])
            .padding(0.1);

        console.log(yearData.map(function(d) { return d.type; }));

        // Add bars for male
        svg.selectAll(".barGroup.male")
            .data(nestedData.get('Male'))
            .enter().append("rect")
            .attr("class", "male")
            .attr("fill", color('Male'))
            .attr("y", function(d) { return y(d.type); })
            .attr("x", width / 2) // Start position at the center
            .attr("width", 0) // Start width at 0 for animation
            .attr("height", y.bandwidth())
            .transition()
            .duration(1000)
            .attr("x", function(d) { return xMale(d.value); })
            .attr("width", function(d) { return (width / 2) - xMale(d.value); });
/*
        // Add bars for female
        svg.selectAll(".barGroup.female")
            .data(nestedData.get('Female'))
            .enter().append("rect")
            .attr("class", "female")
            .attr("fill", color('Female'))
            .attr("y", function(d) { return y(d.type); })
            .attr("x", width / 2 + margin.middle)
            .attr("width", 0)
            .attr("height", y.bandwidth())
            .on("mouseover", function(event, d) { showTooltip(event, d, 'Female'); })
            .on("mouseout", hideTooltip)
            .transition()
            .duration(1000)
            .attr("width", function(d) { return xFemale(d.value); });

        // Axes and labels
        svg.append("g")
            .attr("transform", "translate(" + (width / 2) + "," + 0 + ")")
            .call(d3.axisLeft(y).tickSize(0))
            .selectAll("text")
            .remove();

        svg.selectAll(".cancer-label")
            .data(yearData)
            .enter().append("text")
            .attr("class", "cancer-label")
            .attr("x", width / 2 + 150)
            .attr("y", function(d) { return y(d.type) + y.bandwidth() / 2; })
            .attr("text-anchor", "middle")
            .attr("alignment-baseline", "start")
            .attr("font-family", "sans-serif")
            .attr("font-size", "12px")
            .text(function(d) { return d.type; });

        svg.append("g")
            .attr("class", "x axis")
            .attr("transform", "translate(0," + height + ")")
            .call(d3.axisBottom(xMale)
                .ticks(5)
                .tickFormat(d => d3.format(",")(d))
                .tickSize(0));

        svg.append("g")
            .attr("class", "x axis")
            .attr("transform", "translate(" + (width / 2 + margin.middle) + "," + height + ")")
            .call(d3.axisBottom(xFemale)
                .ticks(5)
                .tickFormat(d => d3.format(",")(d))
                .tickSize(0));

        svg.append("g")
            .attr("transform", "translate(" + (width / 2 + margin.middle) + "," + 0 + ")")
            .call(d3.axisRight(y).tickSize(0))
            .selectAll("text")
            .remove();

        // Create legend
        var legend = svg.selectAll(".legend")
            .data(['Male', 'Female'])
            .enter().append("g")
            .attr("class", "legend")
            .attr("transform", function(d, i) { return "translate(0," + (i * 20 + 20) + ")"; });

        legend.append("rect")
            .attr("x", width + margin.middle - 18)
            .attr("width", 18)
            .attr("height", 18)
            .attr("fill", color);

        legend.append("text")
            .attr("x", width + margin.middle - 24)
            .attr("y", 9)
            .attr("dy", ".35em")
            .style("text-anchor", "end")
            .text(function(d) { return d; });

            */
    });
}

createPyramidChart(2017);
