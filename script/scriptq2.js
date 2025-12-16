document.getElementById('year-slider').addEventListener('input', function() {
    var selectedYear = this.value;
    document.getElementById('current-year').textContent = selectedYear;
    createStackedBarChart(selectedYear);
});

function createStackedBarChart(year) {
    var existingSvg = d3.select("#chart svg");
    if (!existingSvg.empty()) {
        existingSvg.remove();
    }
    var datapath = "resources/mortality" + year + ".csv";

    d3.csv(datapath).then(function(data) {
        // Extract causes
        var causes = data.map(d => d.Cause);

        // Create a color scale
        var color = d3.scaleOrdinal()
            .domain(['Male', 'Female'])
            .range(['blue', 'pink']);

        // Create a stack generator
        var stack = d3.stack()
            .keys(['Male', 'Female'])
            .order(d3.stackOrderNone)
            .offset(d3.stackOffsetNone);

        // Stack the data
        var stackedData = stack(data.map(d => ({
            cause: d.Cause,
            Male: +d.Male,
            Female: +d.Female
        })));

        // Set up the SVG and margins
        var margin = { top: 20, right: 30, bottom: 30, left: 280 };
        var width = 700;
        var height = 500;

        var svg = d3.select("#chart")
            .append("svg")
            .attr("width", width + margin.left + margin.right)
            .attr("height", height + margin.top + margin.bottom)
            .append("g")
            .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

        // Create scales
        var x = d3.scaleLinear()
            .domain([0, d3.max(stackedData, d => d3.max(d, d => d[1]))])
            .nice()
            .range([0, width]);

        var y = d3.scaleBand()
            .domain(causes)
            .range([height, 0])
            .padding(0.1);

        // Add bars
        svg.selectAll(".barGroup")
            .data(stackedData)
            .enter().append("g")
            .attr("fill", function(d) { return color(d.key); })
            .selectAll("rect")
            .data(function(d) { return d; })
            .enter().append("rect")
            .attr("y", function(d) { return y(d.data.cause); })
            .attr("x", function(d) { return x(d[0]); })
            .attr("width", 0) // Start width at 0 for animation
            .attr("height", y.bandwidth())
            .on("mouseover", function(event, d) {
                var total = d.data.Male + d.data.Female;
                var value = d[1] - d[0];
                var percentage = ((value / total) * 100).toFixed(1) + "%";
                var xPosition = x(d[0]) + (x(d[1]) - x(d[0])) / 2; // Adjusted for closer tooltip
                var yPosition = y(d.data.cause) + y.bandwidth() / 3;
                var tooltipText = "";

                // Check if the cause is Neoplasms
                if(d.data.cause === "Neoplasms") {
                    tooltipText = percentage + "  Click to learn more about Cancer's Type";
                }else{
                    tooltipText = percentage;
                }

                // Create a tooltip group
                var tooltip = svg.append("g")
                    .attr("class", "tooltip")
                    .attr("transform", `translate(${xPosition}, ${yPosition - 20})`);

                // Add background rect
                var tooltipBackground = tooltip.append("rect")
                    .attr("width", 50)
                    .attr("height", 20)
                    .attr("fill", "lightgrey")
                    .attr("rx", 5)
                    .attr("ry", 5);

                // Add text
                var tooltipText = tooltip.append("text")
                    .attr("x", 25)
                    .attr("y", 15)
                    .attr("text-anchor", "middle")
                    .style("font-weight", "bold")
                    .text(tooltipText);

                // Adjust rect width to fit text
                var textBBox = tooltipText.node().getBBox();
                tooltipBackground
                    .attr("width", textBBox.width + 10)
                    .attr("height", textBBox.height + 5)
                    .attr("x", textBBox.x - 5)
                    .attr("y", textBBox.y - 2.5);
            })
            .on("mouseout", function(d) {
                var key = d3.select(this.parentNode).datum().key; // Get the key associated with the group (either 'Male' or 'Female')
                d3.select(this).style("fill", color(key));
                svg.selectAll(".tooltip").remove(); // Remove the tooltip
            })
            .on("click", function(event, d) {
                if (d.data.cause === "Neoplasms") {
                    window.location.href = "web3.html";
                }
            })
            .transition() // Apply transition for growth animation
            .duration(3000)
            .attr("width", function(d) { return x(d[1]) - x(d[0]); })
            ;

        // Add axes
        svg.append("g").call(d3.axisLeft(y));

        svg.append("g")
            .attr("transform", "translate(0," + height + ")")
            .call(d3.axisBottom(x));

        // Create legend
        var legend = svg.selectAll(".legend")
            .data(['Male', 'Female'])
            .enter().append("g")
            .attr("class", "legend")
            .attr("transform", function(d, i) { return "translate(0," + i * 20 + ")"; });

        legend.append("rect")
            .attr("x", width - 18)
            .attr("width", 18)
            .attr("height", 18)
            .style("fill", color);

        legend.append("text")
            .attr("x", width - 24)
            .attr("y", 9)
            .attr("dy", ".35em")
            .style("text-anchor", "end")
            .text(function(d) { return d; });
    }).catch(function(error) {
        console.error('Error loading the data:', error);
    });
}

createStackedBarChart(2017);