/**
 * ============================================================
 * CourseCard Component
 * ------------------------------------------------------------
 * Hiển thị thông tin khóa học / môn học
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
const CourseCard = ({

    title,

    teacher,

    image,

    level,

    progress = 0,

    onPress

}) => {

    return (

        <TouchableOpacity

            activeOpacity={0.8}

            style={styles.container}

            onPress={onPress}

        >

            <Image

                source={image}

                style={styles.image}

                resizeMode="cover"

            />

            <View style={styles.content}>

                <Text style={styles.title}>

                    {title}

                </Text>

                <Text style={styles.teacher}>

                    {teacher}

                </Text>
                                <View style={styles.levelRow}>

                    <Ionicons

                        name="school"

                        size={18}

                        color={COLORS.primary}

                    />

                    <Text style={styles.level}>

                        {level}

                    </Text>

                </View>

                <View style={styles.progressBackground}>

                    <View

                        style={[

                            styles.progressFill,

                            {

                                width:`${progress}%`

                            }

                        ]}

                    />

                </View>

                <Text style={styles.progressText}>

                    {progress}% hoàn thành

                </Text>

            </View>

        </TouchableOpacity>

    );

};
const styles = StyleSheet.create({

    container:{

        backgroundColor:"#FFFFFF",

        borderRadius:15,

        overflow:"hidden",

        marginVertical:10,

        elevation:3

    },

    image:{

        width:"100%",

        height:160

    },

    content:{

        padding:SPACING.md

    },

    title:{

        fontSize:FONT.title,

        fontWeight:"bold",

        color:"#333"

    },

    teacher:{

        marginTop:5,

        color:"#777"

    },

    levelRow:{

        flexDirection:"row",

        alignItems:"center",

        marginTop:10

    },

    level:{

        marginLeft:5,

        color:COLORS.primary,

        fontWeight:"bold"

    },

    progressBackground:{

        marginTop:12,

        width:"100%",

        height:10,

        backgroundColor:"#EEEEEE",

        borderRadius:10

    },

    progressFill:{

        height:10,

        backgroundColor:COLORS.primary,

        borderRadius:10

    },

    progressText:{

        marginTop:6,

        color:"#666"

    }

});
export default CourseCard;