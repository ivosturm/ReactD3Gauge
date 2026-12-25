import { Component, ReactElement } from "react";
import { ValueStatus } from "mendix";

import { RangeArrayType, ReactGaugeContainerProps } from "../typings/ReactGaugeProps";

import "./ui/ReactGauge.css";
import ReactSpeedometer, { Transition } from "react-d3-speedometer";

export default class ReactGauge extends Component<ReactGaugeContainerProps> {
    executeAction(): void {
        if (this.props.onClickAction) {
            this.props.onClickAction.execute();
        }
    }
    roundWithPrecision(value: number, precision: number): number {
        const multiplier = Math.pow(10, precision || 0);
        return Math.round(value * multiplier) / multiplier;
    }
    checkRangeSections(rangeArray: RangeArrayType[]): string {
        // check if range starts with 0 and ends with 100
        let rangeMessage = "";
        let maxFound = false;
        let rangeEnd = 0;

        for (let k = 0; k < rangeArray.length; k++) {
            // check if first object starts at zero
            if (k === 0) {
                if (rangeArray[k].rangeStart !== 0) {
                    rangeMessage = "The first Range should start at 0. Please correct the widget settings! ";
                }
            }
            // check if subsequent objects are joining
            else {
                if (rangeEnd !== rangeArray[k].rangeStart) {
                    rangeMessage +=
                        "Subsequent ranges should start at the end of the previous range. Please correct the widget settings! ";
                }
            }
            // store rangeEnd so can be used in next iteration to check the rangeStart;
            rangeEnd = rangeArray[k].rangeEnd;

            if (rangeArray[k].rangeEnd === 100) {
                maxFound = true;
            }
        }

        if (!maxFound) {
            rangeMessage += "The last range should end at 100. Please correct the widget settings!";
        }

        return rangeMessage;
    }
    renderError(message: string): ReactElement {
        return (
            <div
                className={"react-gauge-chart-error-div alert alert-danger mx-validation-message"}
                style={
                    this.props.fluidWidth
                        ? { width: "100%", height: 0.6 * this.props.width + "px" }
                        : { width: this.props.width + "px", height: 0.6 * this.props.width + "px" }
                }
            >
                {message}
            </div>
        );
    }
    render(): ReactElement | null {
        // check if data of mendix object already available (and not empty). If not, don't render...
        if (
            !this.props.valueAttr ||
            this.props.valueAttr.status !== ValueStatus.Available ||
            this.props.valueAttr.value === undefined
        ) {
            return null;
        }
        // sort range array on start
        const rangeArraySorted: RangeArrayType[] = [...this.props.rangeArray].sort((a, b) => {
            return a.rangeStart - b.rangeStart;
        });
        // check if ranges start at 0 end at 100 and are adjacent
        const rangeCheckMessage = this.checkRangeSections(rangeArraySorted);
        if (rangeCheckMessage !== "") {
            return this.renderError(
                "Gauge could not be generated as Gauge Sections are ill formatted! Error message: " + rangeCheckMessage
            );
        }
        // create color array and segment array
        const colorArray: string[] = [];
        const segmentArray: number[] = [];
        let max = 100;
        let min = 0;
        max = this.props.maxValueAttr.value ? Number(this.props.maxValueAttr.value) : 100;
        min = this.props.minValueAttr.value ? Number(this.props.minValueAttr.value) : 0;
        if (max <= min) {
            return this.renderError(
                "Gauge could not be generated as the Maximum Value (" +
                    max +
                    ") is not greater than the Minimum Value (" +
                    min +
                    ")! Please correct the widget settings."
            );
        }

        segmentArray.push((rangeArraySorted[0].rangeStart / 100) * (max - min) + min);
        rangeArraySorted.forEach(entry => {
            colorArray.push(entry.colorSection);
            segmentArray.push((entry.rangeEnd / 100) * (max - min) + min);
        });
        // add pointer cursor if on click behavior has been set
        let cursor = "default";
        if (this.props.onClickAction) {
            cursor = "pointer";
        }
        const style = {
            cursor
        };
        // configure label value (rounding + text)
        let value = Number(this.props.valueAttr.value);
        if (this.props.rounding) {
            value = this.roundWithPrecision(value, 0);
        }
        // keep the needle within the arc
        value = Math.min(Math.max(value, min), max);
        let currentValueText = this.props.currentValueText;
        if (!this.props.displayValue) {
            currentValueText = "";
        }

        // configure animation (map from XML enum to speedometer library enum)
        const enumKey = this.props.needleTransition;
        const needleTransition = Transition[enumKey];

        const isClickable = !!this.props.onClickAction;
        // gradient mode uses a number of segments, otherwise the explicit range stops are used
        const noOfSegments = this.props.arcGradientColor ? this.props.arcGradientNoOfSegments : undefined;
        const customSegmentStops = this.props.arcGradientColor ? undefined : segmentArray;
        return (
            <div
                role={isClickable ? "button" : "meter"}
                aria-label={this.props.valueAttr.displayValue}
                aria-valuenow={isClickable ? undefined : value}
                aria-valuemin={isClickable ? undefined : min}
                aria-valuemax={isClickable ? undefined : max}
                tabIndex={isClickable ? 0 : undefined}
                onClick={() => this.executeAction()}
                onKeyDown={event => {
                    if (isClickable && (event.key === "Enter" || event.key === " ")) {
                        event.preventDefault();
                        this.executeAction();
                    }
                }}
                style={style}
            >
                <ReactSpeedometer
                    maxValue={max}
                    minValue={min}
                    value={value}
                    currentValueText={currentValueText}
                    paddingVertical={this.props.paddingLabelVertical}
                    fluidWidth={this.props.fluidWidth}
                    textColor={this.props.textColor}
                    needleColor={this.props.needleColor}
                    height={this.props.width * 0.6}
                    width={this.props.width}
                    dimensionUnit={this.props.dimensionUnit}
                    segments={noOfSegments}
                    maxSegmentLabels={this.props.arcGradientColor ? this.props.arcGradientMaxSegmentLabels : undefined}
                    startColor={colorArray[0]}
                    endColor={colorArray[4]}
                    segmentColors={noOfSegments ? undefined : colorArray}
                    customSegmentStops={noOfSegments ? undefined : customSegmentStops}
                    ringWidth={this.props.arcWidth}
                    needleHeightRatio={this.props.needleHeightRatio / 100}
                    needleTransition={needleTransition}
                    needleTransitionDuration={this.props.needleTransitionDuration}
                />
            </div>
        );
    }
}
