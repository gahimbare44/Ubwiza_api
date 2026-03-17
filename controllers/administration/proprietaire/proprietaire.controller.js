const express = require("express")
const RESPONSE_CODES = require("../../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../../constants/RESPONSE_STATUS")
const Validation = require("../../../class/Validation")
const { Op } = require("sequelize")
const Proprietaire = require("../../../models/Proprietaire")


/**
 * Permet de creer un proprietaire
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leohab <leohab@inoviatech.com>
 * @date 02/4/2025
 */

const createProprietaire = async (req, res) => {
    try {
        const {
            NOM_PRENOM_RESAUSOCIAUX,
            NIF,
            RC,
            BP,
            TELEPHONE,
            PROVINCE,
            COMMUNE,
            ZONNE,
            QUARTIER,
            AVENUE,
            RUE,
            NUMERO_RUE,
            IS_CENTRE_FISCAL,
            SECTEUR_ACTIVITES,
            FORME_JURDIQUE,
            IS_ASSIJESTI,
            IS_ASSIJETTI_TC, 
            IS_ASSIJETTI_PFL, 
            IS_TYPE_CONTRIBUABLE
        } = req.body;
        const data = { ...req.body };

        const validation = new Validation(data, {
            NOM_PRENOM_RESAUSOCIAUX: {
                required: true,
                length: [1, 50],
                alpha: true
            },
            NIF: {
                required: true,
                length: [1, 50],
                alpha: true
            },
            RC: {
                required: true,
                length: [1, 50],
                alpha: true
            },
            BP: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            TELEPHONE: {
                required: true,
                length: [1, 50],
                alpha: true
            },
            PROVINCE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            COMMUNE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            ZONNE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            QUARTIER: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            AVENUE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            RUE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            NUMERO_RUE: {
                required: false,
                length: [1, 20],
                alpha: true
            },
            IS_CENTRE_FISCAL: {
                required: true,
                length: [1, 20],
                alpha: true
            },
            SECTEUR_ACTIVITES: {
                required: false,
                length: [1, 250],
                alpha: true
            },
            FORME_JURDIQUE: {
                required: false,
                alpha: true
            },
            IS_ASSIJESTI: {
                required: true
            },
            IS_ASSIJETTI_TC: {
                required: true
            }, 
            IS_ASSIJETTI_PFL: {
                required: true
            },
            IS_TYPE_CONTRIBUABLE: {
                required: true
            },
    
        }, {
            NOM_PRENOM_RESAUSOCIAUX: {
                required: "Ce champ est obligatoite",
                length: "Le Nom ne doit pas depasser max (50 caracteres)",
                alpha: "Le Nom est invalide"
            },
            NIF: {
                required: "Ce champ est obligatoite",
                length: "Le NIF ne doit pas depasser max (50 caracteres)",
                alpha: "NIF est invalide",
            },
            RC: {
                required: "Ce champ est obligatoite",
                length: "Le RC ne doit pas depasser max (50 caracteres)",
                alpha: "RC est invalide",
            },
            BP: {
                required: false,
                length: "Le BP est invalide",
                alpha: "Le BP est invalide",
            },
            TELEPHONE: {
                required: "Ce champ est obligatoite",
                length: "Le numero de telephone ne doit pas depasser max (12 chiffres)",
                alpha: "le telephone est invalide"
            },
            PROVINCE: {
                required: false,
                length: "La province ne doit pas depasser max (50 caracteres)",
                alpha: "la province est invalide"
            },
            COMMUNE: {
                required: false,
                length: "La commune ne doit pas depasser max (50 caracteres)",
                alpha: "la commune est invalide"
            },
            ZONNE: {
                required: false,
                length: "La zone ne doit pas depasser max (50 caracteres)",
                alpha: "La zonne est invalide"
            },
            QUARTIER: {
                required: false,
                length: "Le quantier/colline ne doit pas depasser max (50 caracteres)",
                alpha: "Le quartier est invalide"
            },
            AVENUE: {
                required: false,
                length: "L'avenu ne doit pas depasser max (50 caracteres)",
                alpha: "L'avenu est invalide"
            },
            RUE: {
                required: false,
                length: "La rue ne doit pas depasser max (50 caracteres)",
                alpha: "La rue est invalide"
            },
            NUMERO_RUE: {
                required: false,
                length: "Le numero de rue ne doit pas depasser max (20 caracteres)",
                alpha: "Le  numero de rue est invalide"
            },
            IS_CENTRE_FISCAL: {
                required: "Ce champ est obligatoite",
                length: "Le centre fiscale ne doit pas depasser max(20 caracteres)",
                alpha: "Le centre fiscale est invalide"
            },
            SECTEUR_ACTIVITES: {
                required: false,
                length: "Le secteur d'activite ne doit pas depasser max (250 caracteres)",
                alpha: "Le secteur d'activite est invalide"
            },
            FORME_JURDIQUE: {
                required: false,
                alpha: "La forme jurdique est invalide"
            },
            IS_ASSIJESTI: {
                required: "Ce champ est obligatoite",
            },
            IS_ASSIJETTI_TC: {
                required: "Ce champ est obligatoite",
            }, 
            IS_ASSIJETTI_PFL: {
                required: "Ce champ est obligatoite",
            },
            IS_TYPE_CONTRIBUABLE: {
                required: "Ce champ est obligatoite",
            },
    
        });

        await validation.run();
        const isValid = await validation.isValidate();
        if (!isValid) {
            const errors = await validation.getErrors();
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Problème de validation des données",
                result: errors
            });
        }

        const proprietaire = await Proprietaire.create({
            NOM_PRENOM_RESAUSOCIAUX,
            NIF,
            RC,
            BP,
            TELEPHONE,
            PROVINCE,
            COMMUNE,
            ZONNE,
            QUARTIER,
            AVENUE,
            RUE,
            NUMERO_RUE,
            IS_CENTRE_FISCAL,
            SECTEUR_ACTIVITES,
            FORME_JURDIQUE,
            IS_ASSIJESTI,
            IS_ASSIJETTI_TC, 
            IS_ASSIJETTI_PFL, 
            IS_TYPE_CONTRIBUABLE
        });

        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le propriétaire a été créé avec succès",
            result: proprietaire
        });
    } catch (error) {
        console.log(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};



/**
 * Permet de modifier  le proprietaire selon son id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leohab <leohab@inoviatech.com>
 * @date 02/4/2025
 */

const updateProprietaire= async (req, res) => {
    try {
        const {ID_PROPRIETAIRE}=req.params
        const {
            NOM_PRENOM_RESAUSOCIAUX,
            NIF,
            RC,
            BP,
            TELEPHONE,
            PROVINCE,
            COMMUNE,
            ZONNE,
            QUARTIER,
            AVENUE,
            RUE,
            NUMERO_RUE,
            IS_CENTRE_FISCAL,
            SECTEUR_ACTIVITES,
            FORME_JURDIQUE,
            IS_ASSIJESTI,
            IS_ASSIJETTI_TC, 
            IS_ASSIJETTI_PFL, 
            IS_TYPE_CONTRIBUABLE
        } = req.body;
        // return console.log(req.body);
        const data = { ...req.body };

        const validation = new Validation(data, {
            NOM_PRENOM_RESAUSOCIAUX: {
                required: true,
                length: [1, 50],
                alpha: true
            },
            NIF: {
                required: true,
                length: [1, 50],
                alpha: true
            },
            RC: {
                required: true,
                length: [1, 50],
                alpha: true
            },
            BP: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            TELEPHONE: {
                required: true,
                length: [1, 50],
                alpha: true
            },
            PROVINCE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            COMMUNE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            ZONNE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            QUARTIER: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            AVENUE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            RUE: {
                required: false,
                length: [1, 50],
                alpha: true
            },
            NUMERO_RUE: {
                required: false,
                length: [1, 20],
                alpha: true
            },
            IS_CENTRE_FISCAL: {
                required: true,
                length: [1, 20],
                alpha: true
            },
            SECTEUR_ACTIVITES: {
                required: false,
                length: [1, 250],
                alpha: true
            },
            FORME_JURDIQUE: {
                required: false,
                alpha: true
            },
            IS_ASSIJESTI: {
                required: true
            },
            IS_ASSIJETTI_TC: {
                required: true
            }, 
            IS_ASSIJETTI_PFL: {
                required: true
            },
            IS_TYPE_CONTRIBUABLE: {
                required: true
            },
    
        }, {
            NOM_PRENOM_RESAUSOCIAUX: {
                required: "Ce champ est obligatoite",
                length: "Le Nom ne doit pas depasser max (50 caracteres)",
                alpha: "Le Nom est invalide"
            },
            NIF: {
                required: "Ce champ est obligatoite",
                length: "Le NIF ne doit pas depasser max (50 caracteres)",
                alpha: "NIF est invalide",
            },
            RC: {
                required: "Ce champ est obligatoite",
                length: "Le RC ne doit pas depasser max (50 caracteres)",
                alpha: "RC est invalide",
            },
            BP: {
                required: false,
                length: "Le BP est invalide",
                alpha: "Le BP est invalide",
            },
            TELEPHONE: {
                required: "Ce champ est obligatoite",
                length: "Le numero de telephone ne doit pas depasser max (12 chiffres)",
                alpha: "le telephone est invalide"
            },
            PROVINCE: {
                required: false,
                length: "La province ne doit pas depasser max (50 caracteres)",
                alpha: "la province est invalide"
            },
            COMMUNE: {
                required: false,
                length: "La commune ne doit pas depasser max (50 caracteres)",
                alpha: "la commune est invalide"
            },
            ZONNE: {
                required: false,
                length: "La zone ne doit pas depasser max (50 caracteres)",
                alpha: "La zonne est invalide"
            },
            QUARTIER: {
                required: false,
                length: "Le quantier/colline ne doit pas depasser max (50 caracteres)",
                alpha: "Le quartier est invalide"
            },
            AVENUE: {
                required: false,
                length: "L'avenu ne doit pas depasser max (50 caracteres)",
                alpha: "L'avenu est invalide"
            },
            RUE: {
                required: false,
                length: "La rue ne doit pas depasser max (50 caracteres)",
                alpha: "La rue est invalide"
            },
            NUMERO_RUE: {
                required: false,
                length: "Le numero de rue ne doit pas depasser max (20 caracteres)",
                alpha: "Le  numero de rue est invalide"
            },
            IS_CENTRE_FISCAL: {
                required: "Ce champ est obligatoite",
                length: "Le centre fiscale ne doit pas depasser max(20 caracteres)",
                alpha: "Le centre fiscale est invalide"
            },
            SECTEUR_ACTIVITES: {
                required: false,
                length: "Le secteur d'activite ne doit pas depasser max (250 caracteres)",
                alpha: "Le secteur d'activite est invalide"
            },
            FORME_JURDIQUE: {
                required: false,
                alpha: "La forme jurdique est invalide"
            },
            IS_ASSIJESTI: {
                required: "Ce champ est obligatoite",
            },
            IS_ASSIJETTI_TC: {
                required: "Ce champ est obligatoite",
            }, 
            IS_ASSIJETTI_PFL: {
                required: "Ce champ est obligatoite",
            },
            IS_TYPE_CONTRIBUABLE: {
                required: "Ce champ est obligatoite",
            },
    

        });

        await validation.run();
        const isValid = await validation.isValidate();
        if (!isValid) {
            const errors = await validation.getErrors();
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Problème de validation des données",
                result: errors
            });
        }

        const proprietaire = await Proprietaire.update({
            NOM_PRENOM_RESAUSOCIAUX,
            NIF,
            RC,
            BP,
            TELEPHONE,
            PROVINCE,
            COMMUNE,
            ZONNE,
            QUARTIER,
            AVENUE,
            RUE,
            NUMERO_RUE,
            IS_CENTRE_FISCAL,
            SECTEUR_ACTIVITES,
            FORME_JURDIQUE,
            IS_ASSIJESTI,
            IS_ASSIJETTI_TC, 
            IS_ASSIJETTI_PFL, 
            IS_TYPE_CONTRIBUABLE
        },{
            where:{
                ID_PROPRIETAIRE
            }
        });

        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le propriétaire a été modifie avec succès",
            result: proprietaire
        });
    } catch (error) {
        console.log(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};


/**
 * Permet lister les proprietaires
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leohab <leohab@inoviatech.com>
 * @date 02/4/2025
 */

const findAll = async (req, res) => {

    try {
        const { rows = 10, first = 0, sortField, sortOrder, search } = req.query
        const defaultSortField = "DATE_INSERTION"
        const defaultSortDirection = "DESC"
        const sortColumns = {
            proprietaire: {
                as: "proprietaire",
                fields: {
                    ID_PROPRIETAIRE: 'ID_PROPRIETAIRE',
                    NOM_PRENOM_RESAUSOCIAUX: 'NOM_PRENOM_RESAUSOCIAUX',
                    NIF: 'NIF',
                    RC: 'RC',
                    BP: 'BP',
                    TELEPHONE: 'TELEPHONE',
                    PROVINCE: 'PROVINCE',
                    COMMUNE: 'COMMUNE',
                    ZONNE: 'ZONNE',
                    QUARTIER: 'QUARTIER',
                    AVENUE: 'AVENUE',
                    RUE: 'RUE',
                    NUMERO_RUE: 'NUMERO_RUE',
                    IS_CENTRE_FISCAL: 'IS_CENTRE_FISCAL',
                    SECTEUR_ACTIVITES: 'SECTEUR_ACTIVITES',
                    FORME_JURDIQUE: 'FORME_JURDIQUE',
                    IS_ASSIJESTI: 'IS_ASSIJESTI',
                    DATE_INSERTION: 'proprietaire.DATE_INSERTION'
                }
            },

        }

        var orderColumn, orderDirection

        // sorting
        var sortModel
        if (sortField) {
            for (let key in sortColumns) {
                if (sortColumns[key].fields.hasOwnProperty(sortField)) {
                    sortModel = {
                        model: key,
                        as: sortColumns[key].as
                    }
                    orderColumn = sortColumns[key].fields[sortField]
                    break
                }
            }
        }
        if (!orderColumn || !sortModel) {
            orderColumn = sortColumns.proprietaire.fields.DATE_INSERTION
            sortModel = {
                model: 'proprietaire',
                as: sortColumns.proprietaire.as
            }
        }

        // ordering
        if (sortOrder == 1) {
            orderDirection = 'ASC'
        } else if (sortOrder == -1) {
            orderDirection = 'DESC'
        } else {
            orderDirection = defaultSortDirection
        }

        // searching
        const globalSearchColumns = [
            `ID_PROPRIETAIRE`,
            `NOM_PRENOM_RESAUSOCIAUX`,
            `NIF`,
            `RC`,
            `BP`,
            `TELEPHONE`,
            `PROVINCE`,
            `COMMUNE`,
            `ZONNE`,
            `QUARTIER`,
            `AVENUE`,
            `RUE`,
            `NUMERO_RUE`,
            `IS_CENTRE_FISCAL`,
            `SECTEUR_ACTIVITES`,
            `FORME_JURDIQUE`,
            `IS_ASSIJESTI`,
            `DATE_INSERTION`

        ]
        var globalSearchWhereLike = {}
        if (search && search.trim() != "") {
            const searchWildCard = {}
            globalSearchColumns.forEach(column => {
                searchWildCard[column] = {
                    [Op.substring]: search
                }
            })
            globalSearchWhereLike = {
                [Op.or]: searchWildCard
            }
        }

        const result = await Proprietaire.findAndCountAll({
            limit: parseInt(rows),
            offset: parseInt(first),
            order: [
                [sortModel, orderColumn, orderDirection]
            ],
            where: {
                ...globalSearchWhereLike,

            },

        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des proprietaires",
            result: {
                data: result.rows,
                totalRecords: result.count
            }
        })
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


/**
 * Permet de supprimer  les proprietaires
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leohab <leohab@inoviatech.com>
 * @date 02/4/2025
 */
const deleteItems = async (req, res) => {
    try {
        const { ids } = req.body
        const itemsIds = JSON.parse(ids)
        await Proprietaire.destroy({
            where: {
                ID_PROPRIETAIRE: {
                    [Op.in]: itemsIds
                }
            }
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Les elements ont ete supprimer avec success",
        })
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


/**
 * Permet de trouver le proprietaire seon son id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leohab <leohab@inoviatech.com>
 * @date 02/4/2025
 */
const findoneProprietaire = async (req, res) => {
    try {
        const { ID_PROPRIETAIRE } = req.params
        const proprietaire = await Proprietaire.findOne({
            where: {
                ID_PROPRIETAIRE
            },
        })
        if (proprietaire) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Le proprietaire",
                result: proprietaire
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Le proprietaire non trouve",
            })
        }
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


module.exports = {
    createProprietaire,
    findAll,
    deleteItems,
    findoneProprietaire,
    updateProprietaire

}