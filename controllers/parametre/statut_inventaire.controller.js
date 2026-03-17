const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Validation = require("../../class/Validation");
const { Op } = require("sequelize")
const Statut_inventaire = require("../../models/Statut_inventaire")


/**
* Modifier un statut invenatiare via son id
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 22/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const updateInventaire = async (req, res) => {

    try {
        const { IDSTATUT_INVENTAIRE  } = req.params;
        const { DESCRIPTION } = req.body
        const data = { ...req.body };
        const validation = new Validation(data, {
            DESCRIPTION: {
                required: true,
                length: [1, 30],
                alpha: true
            }

        }, {
            DESCRIPTION: {
                required: "Ce champ est obligatoire",
                length: "La description ne doit pas depasser max(30 caracteres)",
                alpha: "La description est invalide"
            }
        })
        await validation.run()
        const isValid = await validation.isValidate()
        if (!isValid) {
            const errors = await validation.getErrors()
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Probleme de validation des donnees",
                result: errors
            })
        }

        const statInventaire = await Statut_inventaire.update({
            DESCRIPTION
        }, {
            where: { IDSTATUT_INVENTAIRE : IDSTATUT_INVENTAIRE  }
        })


        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le statut invenatiare a modifie avec succes",
            result: statInventaire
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
* Permet d'afficher les statut inventaires 
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 22/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search } = req.query

        const defaultSortField = "IDSTATUT_INVENTAIRE"
        const defaultSortDirection = "ASC"
        const sortColumns = {
            statut_inventaire: {
                as: "statut_inventaire",
                fields: {
                    IDSTATUT_INVENTAIRE : "IDSTATUT_INVENTAIRE",
                    DESCRIPTION: 'DESCRIPTION',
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
            orderColumn = sortColumns.statut_inventaire.fields.IDSTATUT_INVENTAIRE 
            sortModel = {
                model: 'statut_inventaire',
                as: sortColumns.statut_inventaire.as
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
            "IDSTATUT_INVENTAIRE",
            'DESCRIPTION',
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
        const result = await Statut_inventaire.findAndCountAll({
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
            message: "Liste des statuts inventaires",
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
 * Permet pour recuperer  le statut invenatire via son id
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 22/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findOneStInvenatire = async (req, res) => {
    try {
        const { IDSTATUT_INVENTAIRE  } = req.params
        const statutInvenatiredata = await Statut_inventaire.findOne({
            where: {
                IDSTATUT_INVENTAIRE 
            },
        })
        if (statutInvenatiredata) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "statut invenataire trouve",
                result: statutInvenatiredata
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "statut invenataire non trouvé",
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
    findAll,
    findOneStInvenatire,
    updateInventaire,

}