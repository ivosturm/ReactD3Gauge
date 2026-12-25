import { ReactElement } from "react";
import ReactSpeedometer from "react-d3-speedometer";
import { ReactGaugePreviewProps } from "../typings/ReactGaugeProps";

// Static sample so the gauge is visible in Studio Pro; the real ranges and value are applied at runtime.
const sampleColors = ["#F02828", "#FE6A00", "#E8DD11", "#82E042", "#089F50"];
const sampleStops = [0, 20, 40, 60, 80, 100];

export function preview(props: ReactGaugePreviewProps): ReactElement {
    const width = props.width ?? 400;
    return (
        <div className="react-gauge-editor-preview" style={{ color: props.textColor }}>
            <ReactSpeedometer
                value={50}
                minValue={0}
                maxValue={100}
                currentValueText={props.displayValue ? props.currentValueText : ""}
                paddingVertical={props.paddingLabelVertical ?? 5}
                fluidWidth={props.fluidWidth}
                textColor={props.textColor}
                needleColor={props.needleColor}
                width={width}
                height={0.6 * width}
                dimensionUnit={props.dimensionUnit}
                segmentColors={sampleColors}
                customSegmentStops={sampleStops}
                ringWidth={props.arcWidth ?? 40}
                needleHeightRatio={(props.needleHeightRatio ?? 80) / 100}
            />
        </div>
    );
}
