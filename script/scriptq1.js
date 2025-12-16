var width = 960;
var height = 600;

var svg = d3.select("#map")
    .append("svg")
    .attr("width", width)
    .attr("height", height);

// Add globe background (ocean)
svg.append("circle")
    .attr("cx", width / 2)
    .attr("cy", height / 2)
    .attr("r", 200) // Adjust the radius as needed
    .attr("fill", "skyblue")
    .attr("stroke", "none");

// Add title
svg.append("text")
    .attr("x", width / 2)
    .attr("y", 30)
    .attr("text-anchor", "middle")
    .attr("font-size", "24px")
    .text("Cancer Incidence in the World");

svg.append("text")
    .attr("x", width / 2)
    .attr("y", 60)
    .attr("text-anchor", "middle")
    .attr("font-size", "16px")
    .text("Measured as the number of cases per 100,000 people based on the year 2017");

    
var projection = d3.geoOrthographic()
    .scale(200)
    .translate([width / 2, height / 2])
    .rotate([0,0]);

var path = d3.geoPath().projection(projection);

// Read data from CSV file
d3.csv("resources/datasetq1.csv").then(function(data) {
    
    // Create a map of country names to data values
    var dataMap = new Map();
    data.forEach(function(d) {
        dataMap.set(d.Country, +d.Total);
    });

    var maxValue = d3.max([...dataMap.values()]);
    // Define color scale
    var colorScale = d3.scaleSequential(d3.interpolateYlGn)
        .domain([0, maxValue]);

    // Load world map
    d3.json("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson").then(function(topo) {

        // Add background sky blue circle
        var oceanCircle = svg.append("circle")
            .attr("cx", width / 2)
            .attr("cy", height / 2)
            .attr("r", 200)
            .attr("fill", "skyblue");

        // Draw map
        svg.append("g")
            .selectAll("path")
            .data(topo.features)
            .enter()
            .append("path")
            .attr("d", path)
            .attr("class", "country")
            .attr("fill", function(d) {
                var value = dataMap.get(d.properties.name);
                return value ? colorScale(value) : "#ccc";
            })
            .style("opacity", 0) 
            .transition()
            .duration(1500) 
            .style("opacity", 1); 

        // Enable drag behavior
        var drag = d3.drag()
        .on("drag", function(event) {
            var rotate = projection.rotate();
            projection.rotate([rotate[0] + event.dx / 2, rotate[1] - event.dy / 2]);
            svg.selectAll("path").attr("d", path);
        });

        svg.call(drag);

        // Enable zoom behavior
        var zoom = d3.zoom()
            .scaleExtent([1, 8])
            .on("zoom", function(event) {
                projection.scale(event.transform.k * 200);
                svg.selectAll("path").attr("d", path);
                updateOceanSize();
            });

        svg.call(zoom);

        // Function to update ocean size
        function updateOceanSize() {
            var currentScale = d3.zoomTransform(svg.node()).k;
            oceanCircle.attr("r", 200 * currentScale);
        }

        // Tooltip and mouse events
        var tooltip = d3.select("body").append("div")
            .attr("class", "tooltip")
            .style("opacity", 0);

        svg.selectAll("path")
            .on("mouseover", function(event, d) {
                if(d.properties.name === "Australia"){
                    svg.append("circle")
                        .attr("cx", projection([135, -25])[0]) // Coordinates for Australia's center
                        .attr("cy", projection([135, -25])[1])
                        .attr("r", 0)
                        .style("stroke", "green")
                        .style("stroke-width", 2)
                        .style("fill", "none")
                        .style("opacity", 1)
                        .transition()
                        .duration(5000)
                        .attr("r", 100)
                        .style("opacity", 0)
                        .remove();
                    d3.select(this)
                        .transition()
                        .duration(200)
                        .style("fill", "blue"); // Change fill color on hover
                    d3.select(this).style("stroke", "black");
                    tooltip.transition()
                        .duration(200)
                        .style("opacity", .9);
                    tooltip.html("<strong>"+d.properties.name + "<br/> Total Cases:" + Math.round(dataMap.get(d.properties.name) || "N/A") + "<br/><br/><span style='color: red; font-size: 12px; font-style: italic;'>Click Australia to see cancer cases compared to other causes of mortality.</span>")
                        .style("left", (event.pageX) + "px")
                        .style("top", (event.pageY - 28) + "px");
                }else{
                    d3.select(this)
                    .transition()
                    .duration(200)
                    .style("fill", "blue"); // Change fill color on hover
                    d3.select(this).style("stroke", "black");
                    tooltip.transition()
                        .duration(200)
                        .style("opacity", .9);
                    tooltip.html("<strong>"+d.properties.name + "<br/> Total Cases:" + Math.round(dataMap.get(d.properties.name) || "N/A"))
                        .style("left", (event.pageX) + "px")
                        .style("top", (event.pageY - 28) + "px");
                }
            })
            .on("mouseout", function(d) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .style("fill", function(d) {
                        var value = dataMap.get(d.properties.name);
                        return value ? colorScale(value) : "#ccc";
                    }); // Restore original fill color on mouseout
                d3.select(this).style("stroke", "Brown");
                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
            })
            .on("click", function(event, d) {
                if (d.properties.name === "Australia") {
                    window.location.href = "web2.html";
                }
            });

        // Add legend with discrete squares
        var legendData = d3.range(0, maxValue, maxValue / 20);

        var legend = svg.append("g")
            .attr("class", "legend")
            .attr("transform", "translate(20, 20)");

        legend.selectAll("rect")
            .data(legendData)
            .enter()
            .append("rect")
            .attr("x", 0)
            .attr("y", function(d, i) { return i * 20;})
            .attr("width", 20)
            .attr("height", 20)
            .style("fill", function(d) { return colorScale(d); });

        legend.selectAll("text")
            .data(legendData)
            .enter()
            .append("text")
            .attr("x", 25)
            .attr("y", function(d, i) { return i * 20; })
            .text(function(d) { return Math.round(d); })
            .style("font-size", "12px")
            .style("fill", "#000");

        var maxValueText = Math.round(maxValue);
        legend.append("text")
            .attr("x", 25)
            .attr("y", 400)
            .text(maxValueText)
            .style("font-size", "12px")
            .style("fill", "#000");
    });
});
