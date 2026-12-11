/**
 * ============================================================
 * CustomButton.js
 * ------------------------------------------------------------
 * Nút dùng chung cho toàn bộ hệ thống
 * ============================================================
 */

import React from "react";

import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    View
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import { COLORS } from "../utils/theme";


const CustomButton = ({

    title,

    onPress,

    loading = false,

    disabled = false,

    backgroundColor = COLORS.primary,

    textColor = "#FFFFFF",

    icon = null,

    style,

    textStyle

}) => {

    return (

        <TouchableOpacity

            activeOpacity={0.8}

            disabled={loading || disabled}

            onPress={onPress}

            style={[

                styles.button,

                {

                    backgroundColor:

                        disabled

                            ? "#BDBDBD"

                            : backgroundColor

                },

                style

            ]}

        >

            {

                loading

                    ?

                    (

                        <ActivityIndicator

                            color="#FFFFFF"

                        />

                    )

                    :

                    (

                        <View

                            style={styles.content}

                        >

                            {

                                icon && (

                                    <Ionicons

                                        name={icon}

                                        size={22}

                                        color={textColor}

                                        style={styles.icon}

                                    />

                                )

                            }


                            <Text

                                style={[

                                    styles.text,

                                    {

                                        color: textColor

                                    },

                                    textStyle

                                ]}

                            >

                                {title}

                            </Text>

                        </View>

                    )

            }

        </TouchableOpacity>

    );

};


const styles = StyleSheet.create({

    button: {

        height: 55,

        borderRadius: 12,

        justifyContent: "center",

        alignItems: "center",

        marginVertical: 10,

        elevation: 3

    },

    content: {

        flexDirection: "row",

        alignItems: "center",

        justifyContent: "center"

    },

    icon: {

        marginRight: 8

    },

    text: {

        fontSize: 18,

        fontWeight: "bold"

    }

});


export default CustomButton;