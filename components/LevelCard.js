/**
 * ============================================================
 * LevelCard Component
 * ------------------------------------------------------------
 * Hiển thị cấp độ học tập
 * ============================================================
 */

import React from "react";

import {

    View,

    Text,

    Image,

    TouchableOpacity,

    StyleSheet

} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";

import {

    COLORS,

    FONT,

    SPACING

} from "../utils/theme";
const LevelCard = ({

    title,

    description,

    image,

    selected = false,

    onPress

}) => {

    return (

        <TouchableOpacity

            activeOpacity={0.85}

            onPress={onPress}

            style={[

                styles.container,

                selected && styles.selected

            ]}

        >

            <Image

                source={image}

                style={styles.image}

                resizeMode="contain"

            />

            <View style={styles.content}>

                <Text style={styles.title}>

                    {title}

                </Text>

                <Text style={styles.description}>

                    {description}

                </Text>
                                {

                    selected && (

                        <Ionicons

                            name="checkmark-circle"

                            size={24}

                            color={COLORS.primary}

                            style={styles.icon}

                        />

                    )

                }

            </View>

        </TouchableOpacity>

    );

};
const styles = StyleSheet.create({

    container:{

        flexDirection:"row",

        alignItems:"center",

        backgroundColor:"#FFFFFF",

        borderRadius:15,

        padding:SPACING.md,

        marginVertical:10,

        elevation:3

    },

    selected:{

        borderWidth:2,

        borderColor:COLORS.primary

    },

    image:{

        width:80,

        height:80

    },

    content:{

        flex:1,

        marginLeft:15

    },

    title:{

        fontSize:FONT.title,

        fontWeight:"bold",

        color:"#333"

    },

    description:{

        marginTop:6,

        color:"#666",

        fontSize:FONT.normal

    },

    icon:{

        position:"absolute",

        right:0,

        top:0

    }

});
export default LevelCard;