const { Sequelize, DataTypes } = require("sequelize")
const sequelize = require('../utils/sequerize')
const Types_de_compte = require("./Types_de_compte")

const Compte = sequelize.define("compte", {
    ID_COMPTE: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true
    },
    REF: {
        type: DataTypes.STRING(25),
        allowNull: true,

    },
    LIBELLE_COMPTE_CAISSE: {
        type: DataTypes.STRING(30),
        allowNull: false,

    },

    ID_TYPE_COMPTE: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    DEVISE: {
        type: DataTypes.STRING(30),
        allowNull: false
    },
    DOMICILIATION_DU_COMPTE: {
        type: DataTypes.STRING(25),
        allowNull: false
    },
    SOLDE_INITIAL: {
        type: DataTypes.DECIMAL(20,2),
        allowNull: false,
    },
    NOM_DE_LA_BANQUE: {
        type: DataTypes.STRING(25),
        allowNull: false,
    },
    MONTANT_DISPONIBLE: {
        type: DataTypes.DECIMAL(20,2),
        allowNull: false
    },
    CODE_IBAN: {
        type: DataTypes.STRING(25),
        allowNull: true,
    },
    NUMERO_DE_COMPTE: {
        type: DataTypes.STRING(25),
        allowNull: true,
    },
    ETAT: {
        type: DataTypes.TINYINT(2),
        allowNull: true,
        defaultValue: 0
    },

},
    {
        freezeTableName: true,
        tableName: "compte",
        timestamps: false
    }


)
Compte.belongsTo(Types_de_compte, { foreignKey: 'ID_TYPE_COMPTE', as: 'typecompte' })
module.exports = Compte