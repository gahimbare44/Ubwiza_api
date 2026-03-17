const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');

/**
* fonction model pour Utilisateurs_otp_generates
* @author leonard<habiyakareleonard2019@gmail.com>
* @date 18/10/2024
* @returns 
*/
const Utilisateurs_otp_generates = sequelize.define('utilisateurs_otp_generates', {

    ID_UTILISATEUR_OTP: {
                type: DataTypes.INTEGER,
                allowNull: false,
                primaryKey: true,
                autoIncrement: true
        },
        ID_UTILISATEUR: {
                type: DataTypes.INTEGER,
                allowNull: false
        },
        OTP: {
                type: DataTypes.STRING(12),
                allowNull: false
        },
        IS_OTP_CONFIRMED: {
                type: DataTypes.TINYINT,
                allowNull: false
        },
        DATE_INSERTION: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW
        }
}, {
        freezeTableName: true,
        tableName: 'utilisateurs_otp_generates',
        timestamps: false
})


module.exports = Utilisateurs_otp_generates


