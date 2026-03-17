const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Validation = require("../../class/Validation");
const { Op } = require("sequelize")
const Statut_reception = require("../../models/Statut_reception")


/**
* Modifier un statut reception via son id
* @param {express.Request} req
* @param {express.Response} res
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
*/
const updateReception = async (req, res) => {

    try {
        const { IDSTATUT_RECEPTION } = req.params;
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

        const statRecept = await Statut_reception.update({
            DESCRIPTION
        }, {
            where: { IDSTATUT_RECEPTION: IDSTATUT_RECEPTION }
        })


        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le statut reception a modifie avec succes",
            result: statRecept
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
* Permet d'afficher les statut reception 

* @param {express.Request} req
* @param {express.Response} res
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
*/
const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search } = req.query

        const defaultSortField = "IDSTATUT_RECEPTION"
        const defaultSortDirection = "ASC"
        const sortColumns = {
            statut_reception: {
                as: "statut_reception",
                fields: {
                    IDSTATUT_RECEPTION: "IDSTATUT_RECEPTION",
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
            orderColumn = sortColumns.statut_reception.fields.IDSTATUT_RECEPTION
            sortModel = {
                model: 'statut_reception',
                as: sortColumns.statut_reception.as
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
            "IDSTATUT_RECEPTION",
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
        const result = await Statut_reception.findAndCountAll({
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
            message: "Liste des statut receptions",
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
 * Permet pour recuperer  le statut reception via son id
* @param {express.Request} req
* @param {express.Response} res
* @author Jean Berchmans <icoyjeanber@gmail.com>
 * @date 05/02/2025
*/
const findOneStatutReception = async (req, res) => {
    try {
        const { IDSTATUT_RECEPTION } = req.params
        const statutReception = await Statut_reception.findOne({
            where: {
                IDSTATUT_RECEPTION
            },
        })
        if (statutReception) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "statut reception trouve",
                result: statutReception
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "statut reception non trouvé",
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
    findOneStatutReception,
    updateReception,

}