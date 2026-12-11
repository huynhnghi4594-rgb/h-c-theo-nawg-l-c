import React from "react";

import {
    StyleSheet,
    Text,
    TextInput,
    View
} from "react-native";

import {
    COLORS,
    FONT,
    INPUT,
    SPACING
} from "../utils/theme";

const InputField = React.forwardRef(({
    label,
    error,
    containerStyle,
    labelStyle,
    style,
    accessibilityState,
    ...textInputProps
}, ref) => {
    const hasError = Boolean(error);

    return (
        <View style={[styles.container, containerStyle]}>
            {label ? (
                <Text style={[styles.label, labelStyle]}>
                    {label}
                </Text>
            ) : null}

            <TextInput
                {...textInputProps}
                ref={ref}
                style={[
                    styles.input,
                    hasError && styles.inputError,
                    style
                ]}
                placeholderTextColor={
                    textInputProps.placeholderTextColor || COLORS.lightGray
                }
                accessibilityState={
                    hasError
                        ? { ...accessibilityState, invalid: true }
                        : accessibilityState
                }
            />

            {hasError ? (
                <Text
                    accessibilityRole="alert"
                    style={styles.error}
                >
                    {error}
                </Text>
            ) : null}
        </View>
    );
});

InputField.displayName = "InputField";

const styles = StyleSheet.create({
    container: {
        width: "100%",
        marginBottom: SPACING.sm
    },
    label: {
        color: COLORS.text,
        fontSize: FONT.body,
        marginBottom: SPACING.xs
    },
    input: {
        height: INPUT.height,
        borderWidth: INPUT.borderWidth,
        borderColor: COLORS.border,
        borderRadius: 8,
        paddingHorizontal: INPUT.paddingHorizontal,
        backgroundColor: COLORS.inputBackground,
        color: COLORS.text,
        fontSize: FONT.body
    },
    inputError: {
        borderColor: COLORS.danger
    },
    error: {
        color: COLORS.danger,
        fontSize: FONT.small,
        marginTop: SPACING.xs
    }
});

export default InputField;