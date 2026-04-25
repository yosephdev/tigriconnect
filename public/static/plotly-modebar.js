/**
 * Plotly modebar: one zoom-style interaction, no duplicate toolbars.
 * Use after loading plotly.js: TC_plotlyNewPlot(gd, data, layout) or merge TC_plotlyModebarConfig into your config.
 * Plotly.purge() before newPlot prevents stacked modebars from repeated draws on the same div.
 */
(function (g) {
  g.TC_plotlyModebarConfig = {
    displayModeBar: true,
    displaylogo: false,
    responsive: true,
    modeBarButtonsToRemove: [
      "pan2d",
      "select2d",
      "lasso2d",
      "zoomIn2d",
      "zoomOut2d",
      "autoScale2d",
      "resetScale2d",
      "hoverClosestCartesian",
      "hoverCompareCartesian",
      "toggleSpikelines",
    ],
  };

  g.TC_plotlyNewPlot = function (graphDiv, data, layout, userConfig) {
    if (typeof Plotly === "undefined") {
      console.warn("TC_plotlyNewPlot: Plotly is not on the page");
      return undefined;
    }
    var cfg = Object.assign({}, g.TC_plotlyModebarConfig, userConfig || {});
    Plotly.purge(graphDiv);
    return Plotly.newPlot(graphDiv, data, layout, cfg);
  };
})(typeof window !== "undefined" ? window : this);
