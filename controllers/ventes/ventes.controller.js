const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const DetailVente = require("../../models/DetailVente")
const Paiement = require("../../models/Paiement")
const Client = require("../../models/Gerer/Client_model")
const Ventes = require("../../models/Ventes")
const Produits = require("../../models/Produits")
const Statut_ventes = require("../../models/StatutVentes")
const Utilisateurs = require("../../models/Utilisateurs")
const Mouvementstock = require("../../models/Mouvementstock ")
const STATUT_VENTE = require("../../constants/STATUT_VENTE")
const STATUT_PAYEMENT = require("../../constants/STATUT_PAYEMENT")
const PROFILS = require("../../constants/PROFILS")

const { generateVenteNumber } = require("../../utils/generateVenteNumber")
const { generatePaiementNumber } = require("../../utils/generatePaiementNumber")
const UniteMesure = require("../../models/UniteMesure")
const Proprietaire = require("../../models/Proprietaire")
const { v4: uuidv4 } = require("uuid");


const genereruneVente = async (req, res) => {
    try {
        const { DATE_VENTE, ID_CLIENT, NUMERO_VENTE, DATE_GARANTIE, COMMANTAIRE, NOM_CLIENT, TEL, ID_VENTE, TOTAL_VENTE, MONTANT_PAYE, RESTE_A_PAYE, EMAIL, ID_UTILISATEUR, ID_STATUT_VENTE, ADRESSE_CLIENT } = req.body;

        const data = { ...req.body };

        const validation = new Validation(
            data,
            {
                DATE_VENTE: {
                    required: true,
                },
                DATE_GARANTIE: {
                    required: true,
                },
                ID_CLIENT: {
                    required: true
                },
                // ID_PROPRIETAIRE: {
                //     required: true
                // },
                NOM_CLIENT: {
                    required: false,
                    alpha: true,
                },
                TEL: {
                    required: false,
                    number: true,
                },
                EMAIL: {
                    required: false,
                    length: [1, 100],
                },
                ADRESSE_CLIENT: {
                    required: false,
                    length: [1, 100],
                }
            },
            {
                DATE_VENTE: {
                    required: "La date de vente est obligatoire",
                },
                DATE_GARANTIE: {
                    required: "La date de garantie est obligatoire",
                },
                ID_CLIENT: {
                    required: "Le client est obligatoire"
                },
                // ID_PROPRIETAIRE: {
                //     required: "Le client est obligatoire"
                // },
                NOM_CLIENT: {
                    required: "Le nom du client est obligatoire pour un nouveau client",
                    length: "Le nom ne doit pas dépasser 100 caractères",
                    alpha: "Le nom est invalide",
                },
                TEL: {
                    required: "Le téléphone est obligatoire pour un nouveau client",
                    length: "Le téléphone ne doit pas dépasser 20 caractères",
                    number: "Le téléphone doit être numérique",
                },
                ADRESSE_CLIENT: {
                    required: "L'adresse est obligatoire pour un nouveau client",
                    length: "L'adresse ne doit pas dépasser 100 caractères",
                }
            }
        );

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

        let clientId = ID_CLIENT;

        // Si ID_CLIENT = 0, créer un nouveau client
        if (ID_CLIENT == 0) {
            // Vérifier si un client avec le même téléphone existe déjà
            const clientExistant = await Client.findOne({
                where: { TEL: TEL }
            });

            if (clientExistant) {
                return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                    statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                    httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                    message: "Un client avec ce numéro de téléphone existe déjà",
                    result: { TEL: "Ce numéro de téléphone est déjà utilisé" }
                });
            }

            const nouveauClient = await Client.create({
                NOM_CLIENT,
                TEL,
                ADRESSE_CLIENT,
                EMAIL: EMAIL || null
            });

            clientId = nouveauClient.ID_CLIENT;
        } else {
            // Vérifier que le client existe
            const clientExistant = await Client.findByPk(ID_CLIENT);
            if (!clientExistant) {
                return res.status(RESPONSE_CODES.NOT_FOUND).json({
                    statusCode: RESPONSE_CODES.NOT_FOUND,
                    httpStatus: RESPONSE_STATUS.NOT_FOUND,
                    message: "Le client spécifié n'existe pas"
                });
            }
        }


        const idVenteFinal = ID_VENTE && ID_VENTE !== "" ? ID_VENTE : uuidv4();

        const venteExistant = await Ventes.findOne({
            where: { ID_VENTE: idVenteFinal }
        });

        if (venteExistant) {
            // Si le mouvement existe déjà, retourner un succès avec l'ID existant
            return res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Vente déjà existant",
                result: venteExistant
            });
        }
        
        const utilisateur = ID_UTILISATEUR ? ID_UTILISATEUR : req.userId
        const statvente = ID_STATUT_VENTE ? ID_STATUT_VENTE : STATUT_VENTE.EN_BROUILLON;

        const montantPayeFinal = MONTANT_PAYE ? MONTANT_PAYE : 0;
        const resteAPayeFinal = RESTE_A_PAYE ? RESTE_A_PAYE : 0;
        const totalVenteFinal = TOTAL_VENTE ? TOTAL_VENTE : 0;
        const commentaireFinal = COMMANTAIRE ? COMMANTAIRE : null;
        // Génération du numéro de vente
        const numerovente = ID_UTILISATEUR && ID_STATUT_VENTE ? NUMERO_VENTE : await generateVenteNumber(req.userProprietaire);


        // Création de la vente avec statut "EN_BROUILLON" par défaut
        const nouvelleVente = await Ventes.create({
            ID_VENTE: idVenteFinal,
            DATE_VENTE,
            DATE_GARANTIE,
            ID_UTILISATEUR: utilisateur,
            ID_CLIENT: clientId,
            NUMERO_VENTE: numerovente,
            TOTAL_VENTE: totalVenteFinal,
            MONTANT_PAYE: montantPayeFinal,
            RESTE_A_PAYE: resteAPayeFinal,
            ID_STATUT_VENTE: statvente,
            COMMANTAIRE: commentaireFinal,
            ID_PROPRIETAIRE: req.userProprietaire

        });
        

        // Retourner seulement l'ID de la vente pour la redirection
        return res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "La vente a été créée avec succès",
            result: nouvelleVente.ID_VENTE
        });

    } catch (error) {
        console.log(error);

        // Gestion des erreurs de contrainte
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Erreur de référence (client ou utilisateur inexistant)",
            });
        }

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Un client avec ce numéro de téléphone existe déjà",
            });
        }

        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayez plus tard",
        });
    }
};
const findAllVentes = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search, clientdata, utilisateurdata, statutdata, idUser,idProprietaire } = req.query;

        const defaultSortField = "DATE_INSERTION";
        const defaultSortDirection = "DESC";

        const sortColumns = {
            ventes: {
                fields: {
                    ID_VENTE: 'ID_VENTE',
                    NUMERO_VENTE: 'NUMERO_VENTE',
                    TOTAL_VENTE: 'TOTAL_VENTE',
                    MONTANT_PAYE: 'MONTANT_PAYE',
                    RESTE_A_PAYE: 'RESTE_A_PAYE',
                    DATE_VENTE: 'DATE_VENTE',
                    DATE_GARANTIE: 'DATE_GARANTIE',
                    DATE_INSERTION: 'DATE_INSERTION',
                    'clients.NOM_CLIENT': 'clients.NOM_CLIENT',
                    'DESCRIPTION.LIBELLE': 'DESCRIPTION.LIBELLE',
                    'utilisateur.NOM': 'utilisateur.NOM'
                }
            },
        };

        // Determine the sort column
        let orderColumn;
        let includeInOrder = [];

        if (sortField && sortField in sortColumns.ventes.fields) {
            orderColumn = sortColumns.ventes.fields[sortField];

            // Gérer le tri sur les relations
            if (sortField.startsWith('clients.')) {
                includeInOrder = [{ model: Client, as: 'clients' }];
            } else if (sortField.startsWith('statVente.')) {
                includeInOrder = [{ model: Statut_ventes, as: 'statVente' }];
            } else if (sortField.startsWith('utilisateur.')) {
                includeInOrder = [{ model: Utilisateurs, as: 'utilisateur' }];
            }
        } else {
            orderColumn = sortColumns.ventes.fields[defaultSortField];
        }

        // Determine order direction
        const validSortOrders = {
            'ASC': 'ASC',
            'DESC': 'DESC'
        };

        const orderDirection = validSortOrders[sortOrder] || defaultSortDirection;

        // Searching
        const globalSearchColumns = [
            "NUMERO_VENTE",
            "TOTAL_VENTE",
            "MONTANT_PAYE",
            "RESTE_A_PAYE",
            "DATE_VENTE",
            "DATE_GARANTIE",
            "DATE_INSERTION",
            "COMMANTAIRE"
        ];

        var globalSearchWhereLike = {}
        let utilisateurdatainfo = {}
        let statutdatainfo = {}
        let idUserInfo = {}
        let clientdatainfo = {}
        let proprietairedatainfo = {}

        if (search && search.trim() !== "") {
            const searchWildCard = globalSearchColumns.map(column => ({
                [column]: { [Op.substring]: search }
            }));

            // Ajouter la recherche sur les relations
            searchWildCard.push(
                { '$clients.NOM_CLIENT$': { [Op.substring]: search } },
                { '$clients.TEL$': { [Op.substring]: search } },
                { '$statVente.DESCRIPTION$': { [Op.substring]: search } },
                { '$utilisateur.NOM$': { [Op.substring]: search } },
                { '$utilisateur.PRENOM$': { [Op.substring]: search } }
            );

            globalSearchWhereLike = {
                [Op.or]: searchWildCard
            };
        }

        if (idUser) {
            const findUseradmin = await Utilisateurs.findAll({
                where: {
                    ID_UTILISATEUR: idUser,
                    ID_PROFIL: { [Op.in]: [PROFILS.PHARMACIEN, PROFILS.CHEF] }
                }
            });
            const idsAdmin = findUseradmin.map(user => user.ID_UTILISATEUR);
            if (idsAdmin.length > 0) { // Vérifier si `idsAdmin` contient des valeurs
                idUserInfo = { ID_UTILISATEUR: { [Op.in]: idsAdmin } };
            }
        }
        if(idProprietaire){
            proprietairedatainfo = { ID_PROPRIETAIRE: idProprietaire };
        }



        if (utilisateurdata) {
            utilisateurdatainfo = { ID_UTILISATEUR: utilisateurdata }
        }
        if (clientdata) {
            clientdatainfo = { ID_CLIENT: clientdata }
        }

        if (statutdata) {
            statutdatainfo = { ID_STATUT_VENTE: statutdata }
        }


        const result = await Ventes.findAndCountAll({
            offset: parseInt(first, 10),
            limit: parseInt(rows, 10),
            order: includeInOrder.length > 0
                ? [...includeInOrder, [orderColumn, orderDirection]]
                : [[orderColumn, orderDirection]],
            where: {
                ...globalSearchWhereLike,
                ...utilisateurdatainfo,
                ...clientdatainfo,
                ...statutdatainfo,
                ...idUserInfo,
                ...proprietairedatainfo
            },
            include: [
                {
                    model: Client,
                    as: 'clients',
                    required: false,
                    // attributes: ['ID_CLIENT', 'NOM_CLIENT', 'TEL', 'ADRESSE_CLIENT', 'IS_ASSUJETTI']
                },
                {
                    model: Proprietaire,
                    as: 'proprietaire',
                    required: false,
                    // attributes: ['ID_CLIENT', 'NOM_CLIENT', 'TEL', 'ADRESSE_CLIENT', 'IS_ASSUJETTI']
                },
                {
                    model: Utilisateurs,
                    as: 'utilisateur',
                    required: false,
                    // attributes: ['ID_UTILISATEUR', 'NOM', 'PRENOM']
                },
                {
                    model: Statut_ventes,
                    as: 'statVente',
                    required: false,
                    // attributes: ['ID_STATUT_VENTE', 'LIBELLE']
                },
                {
                    model:Proprietaire,
                    as:'proprietaire',
                    required:false,
                }
            ],

        });

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des ventes",
            result: {
                data: result.rows,
                totalRecords: result.count,
            }
        });

    } catch (error) {
        console.error(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};
const findOneVentes = async (req, res) => {
    try {
        const { ID_VENTE } = req.params;

        const vente = await Ventes.findOne({
            where: {
                ID_VENTE: ID_VENTE
            },
            include: [
                {
                    model: Statut_ventes,
                    as: 'statVente',
                    required: false,
                    attributes: ['ID_STATUT_VENTE', 'DESCRIPTION']
                },
                {
                    model: Proprietaire,
                    as: 'proprietaire',
                    required: false,
                    // attributes: ['ID_CLIENT', 'NOM_CLIENT', 'TEL', 'ADRESSE_CLIENT', 'IS_ASSUJETTI']
                },
                {
                    model: Utilisateurs,
                    as: 'utilisateur',
                    required: false,
                    attributes: ['ID_UTILISATEUR', 'NOM', 'PRENOM', 'EMAIL']
                },
                {
                    model: Client,
                    as: 'clients',
                    required: false,
                    // attributes: ['ID_CLIENT', 'NOM_CLIENT', 'TEL', 'ADRESSE_CLIENT', 'EMAIL', 'IS_ASSUJETTI']
                }
            ],

        });

        if (vente) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Vente trouvée",
                result: vente
            });
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Vente non trouvée",
            });
        }
    } catch (error) {
        console.log(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};
const EnvoyerPaiement = async (req, res) => {
    try {
        const { ID_VENTE } = req.params;

        // Récupérer les détails de la vente avec les produits
        const detailsVente = await DetailVente.findAll({
            where: {
                ID_VENTE
            },
            include: {
                model: Produits,
                as: 'produit',
                required: false,
                attributes: ['ID_PRODUITS', 'NOM', 'STOCK_DISPONIBLE', 'PRIX_VENTE', 'PRIX_ACHAT']
            },
        });

        // Vérifier le stock disponible pour chaque produit
        let mouvementStockUpdates = [];
        let produitUpdates = [];

        for (const detailVente of detailsVente) {
            const produit = detailVente.produit;
            const idProduit = produit.ID_PRODUITS;
            const quantiteVendue = parseFloat(detailVente.QUANTITE);
            const stockDisponible = parseFloat(produit.STOCK_DISPONIBLE);
            const prixVenteUnitaire = parseFloat(detailVente.PRIX_UNIT_TVA);
            const prixAchatUnitaire = parseFloat(detailVente.PRIX_ACHAT);

            // Vérifier si le stock est suffisant
            if (stockDisponible < quantiteVendue) {
                return res.status(RESPONSE_CODES.BAD_REQUEST).json({
                    statusCode: RESPONSE_CODES.BAD_REQUEST,
                    httpStatus: RESPONSE_STATUS.BAD_REQUEST,
                    message: `Stock insuffisant pour le produit: ${produit.NOM}. Stock disponible: ${stockDisponible}, Quantité demandée: ${quantiteVendue}`
                });
            }

            // Calculer le nouveau stock
            const nouveauStock = stockDisponible - quantiteVendue;

            // Préparer la mise à jour du produit
            produitUpdates.push({
                id: idProduit,
                nouveauStock: nouveauStock
            });

            // Préparer le mouvement de stock (TYPE_MOUV = 2 pour vente)
            mouvementStockUpdates.push({
                TYPE_MOUV: 2, // Vente
                ID_PRODUITS: idProduit,
                QUANTITE: quantiteVendue,
                ID_PROPRIETAIRE: req.userProprietaire,
                PRIX_VENTE_UNITAIRE: prixVenteUnitaire,
                PRIX_UNIT_ACHAT: prixAchatUnitaire,
                DATE_INSERTION: new Date()
            });
        }

        // Mettre à jour les stocks des produits
        for (const update of produitUpdates) {
            await Produits.update({
                STOCK_DISPONIBLE: update.nouveauStock
            }, {
                where: { ID_PRODUITS: update.id }
            });
        }

        // Enregistrer les mouvements de stock
        for (const mouvement of mouvementStockUpdates) {
            await Mouvementstock.create(mouvement);
        }

        // Mettre à jour le statut de la vente
        const editStatut = await Ventes.update({
            COMMANTAIRE: "",
            ID_STATUT_VENTE: STATUT_VENTE.NON_PAYE,
        }, {
            where: {
                ID_VENTE: ID_VENTE
            }
        });

        // Générer la référence de paiement
        const referencePaiement = await generatePaiementNumber(req.userProprietaire);
        const findvente = await Ventes.findOne({
            where: {
                ID_VENTE: ID_VENTE
            }
        })
        const montantTotal = findvente.TOTAL_VENTE
        // Créer le paiement
        const paiement = await Paiement.create({
            REF_PAIEMENT: referencePaiement,
            ID_VENTE: ID_VENTE,
            ID_STATUT_PAYEMENT: STATUT_PAYEMENT.EN_BROUILLON,
            DATE_PAIEMENT: new Date(),
            ID_UTILISATEUR: req.userId,
            MONTANT_PAYE: 0,
            ID_PROPRIETAIRE: req.userProprietaire,
            MONTANT_PAIEMENT: montantTotal
        });


        return res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "La vente a bien été lancée avec succès",
            result: paiement,
        });


    } catch (error) {
        console.log(error);

        // Gestion des erreurs de contrainte
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Erreur de référence (produit ou vente inexistant)",
            });
        }

        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};

const AddproduitInVenteDetail = async (req, res) => {
    try {
        const { ID_VENTE, QUANTITE, PRIX_UNIT_HTVA, ID_PRODUITS, ID_DETAIL_VENTE,ID_PROPRIETAIRE } = req.body;

        const data = { ...req.body };


        const validation = new Validation(data,
            {
                QUANTITE: {
                    required: true,
                    decimal: true
                },
                PRIX_UNIT_HTVA: {
                    required: true,
                    decimal: true
                },
                ID_VENTE: {
                    required: true
                },
                ID_PRODUITS: {
                    required: true
                }
            },
            {
                QUANTITE: {
                    required: "Ce champ est obligatoire",
                    decimal: "La quantité doit être un nombre"
                },

                PRIX_UNIT_HTVA: {
                    required: "Ce champ est obligatoire",
                    decimal: "Le prix unitaire HTVA doit être un nombre"
                },



                ID_VENTE: {
                    required: "Ce champ est obligatoire",
                },
                ID_PRODUITS: {
                    required: "Le produit est obligatoire"
                }
            }
        );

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
      const idProprietaireFinal = ID_PROPRIETAIRE ? ID_PROPRIETAIRE : req.userProprietaire
        // Trouver la vente par son numéro Ventes des produits
        const vente = await Ventes.findOne({
            where: {
                ID_VENTE: ID_VENTE
            }
        });

        if (!vente) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Vente non trouvée",
            });
        }



        // Vérifier si le produit existe et récupérer son stock
        const produit = await Produits.findOne({
            where: {
                ID_PRODUITS: ID_PRODUITS
            },
            attributes: ['ID_PRODUITS', 'NOM', 'STOCK_DISPONIBLE']
        });

        if (!produit) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Produit non trouvé",
            });
        }

        const quantiteDemandee = parseFloat(QUANTITE);
        const stockDisponible = parseFloat(produit.STOCK_DISPONIBLE);

        // Vérifier si la quantité demandée est disponible
        if (quantiteDemandee > stockDisponible) {
            return res.status(RESPONSE_CODES.BAD_REQUEST).json({
                statusCode: RESPONSE_CODES.BAD_REQUEST,
                httpStatus: RESPONSE_STATUS.BAD_REQUEST,
                message: `Quantité insuffisante pour le produit: ${produit.NOM}. Stock disponible: ${stockDisponible}, Quantité demandée: ${quantiteDemandee}`,
            });
        }

        // Vérifier si le produit est déjà dans le détail de vente
        const detailVenteExistant = await DetailVente.findOne({
            where: {
                [Op.and]: [
                    { ID_PRODUITS: ID_PRODUITS },
                    { ID_VENTE: ID_VENTE }
                ]
            }
        });

   
        if (detailVenteExistant === null) {
            // Calculer les prix avec TVA
            const prixUnitTVA = parseFloat(PRIX_UNIT_HTVA) * 1.18; // +18%
            const prixTotalTVA = prixUnitTVA * quantiteDemandee;
            const idVentteDetailFinal = ID_DETAIL_VENTE && ID_DETAIL_VENTE !== "" ? ID_DETAIL_RECEPTION : uuidv4();

            // Créer un nouveau détail de vente
            await DetailVente.create({
                ID_DETAIL_VENTE: idVentteDetailFinal,
                ID_VENTE: ID_VENTE,
                ID_PRODUITS: ID_PRODUITS,
                QUANTITE: quantiteDemandee,
                PRIX_UNIT_HTVA: parseFloat(PRIX_UNIT_HTVA),
                PRIX_UNIT_TVA: prixUnitTVA,
                PRIX_TOTAL_TVA: prixTotalTVA,
                DATE_INSERTION: new Date(),
                ID_PROPRIETAIRE:idProprietaireFinal
            });
        } else {
            // Calculer les nouveaux prix avec TVA
            const nouvelleQuantite = quantiteDemandee;
            const prixUnitTVA = parseFloat(PRIX_UNIT_HTVA) * 1.18; // +18%
            const prixTotalTVA = prixUnitTVA * nouvelleQuantite;

            // Mettre à jour la quantité existante
            await DetailVente.update({
                QUANTITE: nouvelleQuantite,
                PRIX_UNIT_HTVA: parseFloat(PRIX_UNIT_HTVA),
                PRIX_UNIT_TVA: prixUnitTVA,
                PRIX_TOTAL_TVA: prixTotalTVA,

            }, {
                where: {
                    [Op.and]: [
                        { ID_PRODUITS: ID_PRODUITS },
                        { ID_VENTE: ID_VENTE }
                    ]
                }
            });
        }

        // Calculer le montant total de la vente
        const detailsVente = await DetailVente.findAll({
            where: {
                ID_VENTE: ID_VENTE
            }
        });

        let montantTotal = 0.00;
        let TotalTVA = 0.00;

        // Parcourir tous les détails et accumuler les montants
        detailsVente.forEach(detail => {
            const prixTotal = parseFloat(detail.QUANTITE) * parseFloat(detail.PRIX_UNIT_TVA);
            montantTotal += prixTotal;
        });

        detailsVente.forEach(detail => {
            const prixTotal = (parseFloat(detail.PRIX_UNIT_TVA) - parseFloat(detail.PRIX_UNIT_HTVA)) * QUANTITE;
            TotalTVA += prixTotal;
        });

        // Mettre à jour le montant total de la vente
        await Ventes.update({
            TOTAL_VENTE: montantTotal,
            RESTE_A_PAYE: montantTotal - parseFloat(vente.MONTANT_PAYE || 0),
            TVA: TotalTVA
        }, {
            where: {
                ID_VENTE: ID_VENTE
            }
        });

        return res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le produit a été ajouté à la vente avec succès",
        });

    } catch (error) {
        console.log(error);

        // Gestion des erreurs de contrainte
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Erreur de référence (produit ou vente inexistant)",
            });
        }

        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};


const FindDetailsByVente = async (req, res) => {
    try {
        const { ID_VENTE } = req.params
        const LdcmdCl = await DetailVente.findAll({
            where: {
                ID_VENTE
            },
            include: [{
                model: Ventes,
                as: 'vente',
                required: false,
            },
            {
                model: Produits,
                as: 'produit',
                required: false,
                include: {
                    model: UniteMesure,
                    as: "uniteMesure",
                    required: false
                }
            },


            ]
        })
        if (LdcmdCl) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Les details vente sont trouvees",
                result: LdcmdCl
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Les details vente ne sont pas trouvees",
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

const EditListeDetailsVente = async (req, res) => {
    try {
        const { ID_DETAIL_VENTE } = req.params;
        const { dataliste } = req.body;
        const data = { ...req.body };

        const validation = new Validation(data);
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

        const listEditVente = JSON.parse(dataliste);
        const idProduit = listEditVente.ID_PRODUITS;
        const quantite = listEditVente.QUANTITE;
        const prixUnitHTVA = listEditVente.PRIX_UNIT_HTVA;
        const prixAchat = listEditVente.PRIX_ACHAT;

        // Calculer les prix avec TVA automatiquement
        const prixUnitTVA = parseFloat(prixUnitHTVA) * 1.18; // +18%
        const prixTotalTVA = prixUnitTVA * parseFloat(quantite);

        // Mettre à jour le détail de vente
        const editDetailVente = await DetailVente.update({
            ID_PRODUITS: idProduit,
            QUANTITE: quantite,
            PRIX_UNIT_HTVA: prixUnitHTVA,
            PRIX_UNIT_TVA: prixUnitTVA,
            PRIX_TOTAL_TVA: prixTotalTVA,
            PRIX_ACHAT: prixAchat
        }, {
            where: {
                ID_DETAIL_VENTE: ID_DETAIL_VENTE
            }
        });

        // Récupérer le détail de vente mis à jour
        const detailVente = await DetailVente.findOne({
            where: {
                ID_DETAIL_VENTE: ID_DETAIL_VENTE
            }
        });

        if (!detailVente) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Détail de vente non trouvé",
            });
        }

        // Récupérer tous les détails de la vente
        const allDetailsVente = await DetailVente.findAll({
            where: {
                ID_VENTE: detailVente.ID_VENTE
            }
        });

        // Calculer le nouveau montant total TVA
        let montantTotalTVA = 0.00;
        allDetailsVente.forEach(detail => {
            const prixTotal = parseFloat(detail.QUANTITE) * parseFloat(detail.PRIX_UNIT_TVA);
            montantTotalTVA += prixTotal;
        });

        // Récupérer la vente pour connaître le montant déjà payé
        const vente = await Ventes.findOne({
            where: {
                ID_VENTE: detailVente.ID_VENTE
            }
        });

        // Calculer le nouveau reste à payer
        const montantPaye = parseFloat(vente.MONTANT_PAYE || 0);
        const resteAPaye = montantTotalTVA - montantPaye;

        // Mettre à jour le montant total de la vente et le reste à payer
        await Ventes.update({
            TOTAL_VENTE: montantTotalTVA,
            RESTE_A_PAYE: resteAPaye
        }, {
            where: {
                ID_VENTE: detailVente.ID_VENTE
            }
        });

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Détail de vente modifié avec succès",
            result: editDetailVente
        });

    } catch (error) {
        console.log(error);

        // Gestion des erreurs de contrainte
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Erreur de référence (produit ou vente inexistant)",
            });
        }

        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};
const deleteItems = async (req, res) => {
    try {
        const { ids } = req.body;
        const itemsIds = JSON.parse(ids);

        // Vérifiez si le détail de vente existe
        const existingDetailVente = await DetailVente.findOne({
            where: {
                ID_DETAIL_VENTE: itemsIds[0]
            }
        });

        if (!existingDetailVente) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Aucun détail de vente trouvé pour l'ID fourni.",
            });
        }

        // Récupérez l'ID_VENTE pour mettre à jour le montant total
        const { ID_VENTE } = existingDetailVente.toJSON();

        // Récupérez les détails de l'élément à supprimer
        const itemToDelete = await DetailVente.findOne({
            attributes: ['QUANTITE', 'PRIX_UNIT_TVA', 'PRIX_TOTAL_TVA'],
            where: {
                ID_DETAIL_VENTE: itemsIds[0]
            }
        });

        if (!itemToDelete) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Détail de la vente non trouvé.",
            });
        }

        // Récupérez la vente pour connaître le montant total et le montant payé
        const vente = await Ventes.findOne({
            attributes: ['TOTAL_VENTE', 'MONTANT_PAYE'],
            where: {
                ID_VENTE: ID_VENTE
            }
        });

        // Assurez-vous que la vente existe
        if (!vente) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Vente non trouvée pour l'ID spécifié.",
            });
        }

        // Calculez le nouveau montant total
        let nouveauTotalVente = parseFloat(vente.TOTAL_VENTE) - parseFloat(itemToDelete.PRIX_TOTAL_TVA);

        // Assurez-vous que le total ne devient pas négatif
        if (nouveauTotalVente < 0) {
            nouveauTotalVente = 0;
        }

        // Calculez le nouveau reste à payer
        const montantPaye = parseFloat(vente.MONTANT_PAYE || 0);
        let nouveauResteAPaye = nouveauTotalVente - montantPaye;

        // Assurez-vous que le reste à payer ne devient pas négatif
        if (nouveauResteAPaye < 0) {
            nouveauResteAPaye = 0;
        }

        // Supprimez le détail de vente
        await DetailVente.destroy({
            where: {
                ID_DETAIL_VENTE: itemsIds[0]
            }
        });

        // Mettez à jour la vente avec les nouveaux montants
        await Ventes.update(
            {
                TOTAL_VENTE: nouveauTotalVente,
                RESTE_A_PAYE: nouveauResteAPaye
            },
            {
                where: {
                    ID_VENTE: ID_VENTE
                }
            }
        );

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "L'élément a été supprimé avec succès",
        });

    } catch (error) {
        console.log(error);

        // Gestion des erreurs de contrainte
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Impossible de supprimer ce détail de vente",
            });
        }

        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayez plus tard",
        });
    }
};


const findAllDetailVente = async (req, res) => {

    try {
        const { rows = 10, first = 0, sortField, sortOrder, search, userId, referencedata,idUser } = req.query

        const defaultSortField = "DATE_INSERTION"
        const defaultSortDirection = "DESC"
        const sortColumns = {
            detailvente: {
                as: "detailvente",
                fields: {
                    ID_DETAIL_VENTE: 'ID_DETAIL_VENTE',
                    QUANTITE: 'QUANTITE',
                    PRIX_UNIT: 'PRIX_UNIT',
                    DATE_INSERTION: 'detailvente.DATE_INSERTION'
                }
            },

            vente: {
                as: "venteMedic",
                fields: {
                    ID_VENTE: 'ID_VENTE',
                    DATE_VENTE: 'DATE_VENTE',
                    NUMERO_VENTE: 'NUMERO_VENTE',
                }
            },
            stock_vente: {
                as: "stockV",
                fields: {
                    ID_STOCK: 'ID_STOCK',
                    QUANTITE: 'QUANTITE'
                },
                catalogues_produits: {
                    as: 'catalogue',
                    fields: {
                        ID_PRODUITS: 'ID_PRODUITS',
                        NOM_PRODUITS: 'NOM_PRODUITS',
                    }
                }
            }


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
            orderColumn = sortColumns.detailvente.fields.DATE_INSERTION
            sortModel = {
                model: 'detailvente',
                as: sortColumns.detailvente.as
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
            'QUANTITE',
            'PRIX_UNIT',
            // `$venteMedic.NUMERO_VENTE$`,
            // `$stockV->catalogue.NOM_PRODUITS$`
        ]
        var globalSearchWhereLike = {}
        let userIdinfo = {}
        let referencedatainfo = {}
        let proprietairedatainfo = {}

        if(idUser){
            proprietairedatainfo = { ID_PROPRIETAIRE: idUser };
        }

        if (referencedata) {
            referencedatainfo = { ID_VENTE: referencedata }
        }

        if (userId) {
            const findVente = await Ventes.findAll({
                where: {
                    ID_UTILISATEUR: userId
                }
            })
            const finddata = findVente.map(dt => dt.ID_VENTE)
            userIdinfo = {
                ID_VENTE: {
                    [Op.in]: finddata
                }
            }
        }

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

        const result = await DetailVente.findAndCountAll({
            limit: parseInt(rows),
            offset: parseInt(first),
            order: [
                [sortModel, orderColumn, orderDirection]
            ],
            where: {
                ...globalSearchWhereLike,
                ...userIdinfo,
                ...referencedatainfo,
                ...proprietairedatainfo
            },

            include: [{
                model: Ventes,
                as: 'vente',
                required: false,
            },
            {
                model: Produits,
                as: 'produit',
                required: false,
                include: {
                    model: UniteMesure,
                    as: 'uniteMesure',
                    required: false,

                }
            },
               {
                model :Proprietaire,
                as : 'proprietaire',
                required : false,
               }

            ]
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste detail des vente",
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


module.exports = {
    genereruneVente,
    findAllVentes,
    findOneVentes,
    EnvoyerPaiement,
    AddproduitInVenteDetail,
    FindDetailsByVente,
    EditListeDetailsVente,
    deleteItems,
    findAllDetailVente

}