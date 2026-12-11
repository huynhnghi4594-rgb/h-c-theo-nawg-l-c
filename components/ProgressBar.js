/**
 * ============================================================
 * ProgressBar Component
 * ------------------------------------------------------------
 * Hiển thị tiến độ học tập
 * ============================================================
 */

import React from "react";

import {
    View,
    Text,
    StyleSheet
} from "react-native";

import {
    COLORS,
    FONT,
    SPACING
} from "../utils/theme";

const ProgressBar = ({

    progress = 0,

    showPercent = true,

    height = 12,

    color = COLORS.primary,

    backgroundColor = "#E0E0E0"

}) => {

    const percent = Math.min(

        Math.max(progress, 0),

        100

    );

    return (

        <View style={styles.container}>

            {

                showPercent && (

                    <Text style={styles.percent}>

                        {percent}%

                    </Text>

                )

            }

            <View

                style={[

                    styles.bar,

                    {

                        height,

                        backgroundColor

                    }

                ]}

            >

                <View

                    style={[

                        styles.fill,

                        {

                            width: `${percent}%`,

                            backgroundColor: color,

                            height

                        }

                    ]}

                />

            </View>

        </View>

    );

};

const styles = StyleSheet.create({

    container: {

        width: "100%",

        marginVertical: SPACING.sm

    },

    percent: {

        textAlign: "right",

        marginBottom: 6,

        fontSize: FONT.small,

        color: "#666"

    },

    bar: {

        width: "100%",

        borderRadius: 20,

        overflow: "hidden"

    },

    fill: {

        height: "100%",

        borderRadius: 20

    }

});

export default ProgressBar;